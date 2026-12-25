import { APIError, APIException, AppStoreServerAPIClient, AutoRenewStatus, Environment, SignedDataVerifier, Status } from "@apple/app-store-server-library";
import { asc, eq } from "drizzle-orm";
import { PRODUCTS } from "@/content/plans";
import { getDb } from "@/db";
import { subscription } from "@/db/schema";
import { APPLE_ROOTS } from "./apple-root";
import { appleConfig, isPremium, saveSubscription, type Interval } from "./billing";

const BUNDLE = "app.christigo.lectura";
/** Cuentas que pueden usar a la vez una misma suscripción: el iPhone, el iPad y una más. */
export const MAX_ACCOUNTS = 3;

type Subscription = typeof subscription.$inferSelect;
type Place = "Production" | "Sandbox";
type Purchase = { originalId: string; place: Place };

function verifier(place: Place) {
  const config = appleConfig();
  if (!config) throw new Error("Faltan las claves de Apple");
  // Sin consulta en línea del certificado: el estado se pregunta siempre a Apple antes de dar nada.
  return new SignedDataVerifier(APPLE_ROOTS, false, place === "Sandbox" ? Environment.SANDBOX : Environment.PRODUCTION, BUNDLE, config.appId);
}

function client(place: Place) {
  const { key, keyId, issuerId } = appleConfig()!;
  return new AppStoreServerAPIClient(key, keyId, issuerId, BUNDLE, place === "Sandbox" ? Environment.SANDBOX : Environment.PRODUCTION);
}

/** Prueba primero la tienda real. La de pruebas también vale: es la que usa Apple al revisar la app. */
async function eitherPlace<T>(read: (from: SignedDataVerifier, place: Place) => Promise<T>): Promise<T | null> {
  for (const place of ["Production", "Sandbox"] as const) {
    try { return await read(verifier(place), place); } catch { /* No está firmado por Apple para esta tienda. */ }
  }
  return null;
}

const intervalOf = (product: string | undefined) =>
  (Object.keys(PRODUCTS) as Interval[]).find((interval) => PRODUCTS[interval] === product) ?? null;

/** Compra firmada por Apple que manda el teléfono, o null si no es nuestra o está manipulada. */
export function readPurchase(signed: string): Promise<Purchase | null> {
  return eitherPlace(async (from, place) => {
    const { originalTransactionId, productId, inAppOwnershipType } = await from.verifyAndDecodeTransaction(signed);
    // Lo compartido en familia es de otra persona.
    if (!originalTransactionId || !intervalOf(productId) || inAppOwnershipType === "FAMILY_SHARED") throw new Error("Compra ajena");
    return { originalId: originalTransactionId, place };
  });
}

/** Pregunta a Apple cómo está una suscripción. Lo que manda el teléfono puede ser antiguo, o estar devuelto. */
async function fetchState({ originalId, place }: Purchase) {
  let groups;
  try {
    groups = (await client(place).getAllSubscriptionStatuses(originalId)).data ?? [];
  } catch (error) {
    if (error instanceof APIException && error.apiError === APIError.TRANSACTION_ID_NOT_FOUND) return null;
    throw error;
  }
  const last = groups.flatMap((g) => g.lastTransactions ?? []).find((t) => t.originalTransactionId === originalId);
  if (!last?.signedTransactionInfo || !last.signedRenewalInfo) return null;
  const from = verifier(place);
  const [bought, renewal] = await Promise.all([
    from.verifyAndDecodeTransaction(last.signedTransactionInfo), from.verifyAndDecodeRenewalInfo(last.signedRenewalInfo),
  ]);
  const interval = intervalOf(bought.productId);
  if (!interval || !bought.expiresDate) return null;
  const grace = last.status === Status.BILLING_GRACE_PERIOD;
  const renews = renewal.autoRenewStatus === AutoRenewStatus.ON;
  const next = renews ? intervalOf(renewal.autoRenewProductId) : null;
  return {
    provider: "apple" as const,
    interval,
    status: last.status === Status.ACTIVE || grace ? "active" : last.status === Status.BILLING_RETRY ? "past_due" : "canceled",
    // Si el cobro falla, Apple da unos días para arreglarlo.
    currentPeriodEnd: new Date((grace && renewal.gracePeriodExpiresDate) || bought.expiresDate),
    cancelAtPeriodEnd: !renews,
    nextInterval: next === interval ? null : next,
    appleOriginalId: originalId,
    appleEnvironment: place,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
  };
}

/** Pone al día todas las cuentas que usan la suscripción. */
export async function refreshApple(purchase: Purchase) {
  const state = await fetchState(purchase);
  if (!state) return null;
  const rows = await getDb().update(subscription).set({ ...state, updatedAt: new Date() })
    .where(eq(subscription.appleOriginalId, purchase.originalId)).returning();
  return { state, rows };
}

/**
 * Da Premium a una cuenta con una compra de Apple. Con "asked", la persona acaba de comprar o de restaurar;
 * sin él, es una renovación que llega sola y no debe pasar a otra cuenta abierta en el mismo teléfono.
 */
export async function claimPurchase(purchase: Purchase, userId: string | null, asked: boolean, createUser: () => Promise<string>) {
  const fresh = await refreshApple(purchase);
  if (!fresh || !isPremium(fresh.state)) return "expired";
  if (userId && fresh.rows.some((row) => row.userId === userId)) return "ready";
  if (!asked && fresh.rows.length > 0) return "elsewhere";
  await saveSubscription({ userId: userId ?? await createUser(), ...fresh.state, linkedAt: new Date() });
  // Una compra no puede dar Premium a todo el mundo: al pasar del tope, la cuenta más antigua lo pierde.
  const rows = await getDb().select().from(subscription).where(eq(subscription.appleOriginalId, purchase.originalId)).orderBy(asc(subscription.linkedAt));
  for (const row of rows.slice(0, -MAX_ACCOUNTS)) await getDb().delete(subscription).where(eq(subscription.userId, row.userId));
  return "ready";
}

const HOUR = 60 * 60 * 1000;
/** Si toca renovar y no ha llegado el aviso de Apple, se pregunta. Una vez por hora como mucho. */
export async function renewIfDue(sub: Subscription | null, now = Date.now()): Promise<Subscription | null> {
  if (sub?.provider !== "apple" || sub.status !== "active" || sub.currentPeriodEnd.getTime() > now) return sub;
  if (now - sub.updatedAt.getTime() < HOUR || !appleConfig()) return sub;
  return refreshSubscription(sub).catch((error) => { console.error("Apple no contesta", error); return sub; });
}

export async function refreshSubscription(sub: Subscription): Promise<Subscription> {
  if (!sub.appleOriginalId || !sub.appleEnvironment) return sub;
  const fresh = await refreshApple({ originalId: sub.appleOriginalId, place: sub.appleEnvironment });
  return fresh?.rows.find((row) => row.userId === sub.userId) ?? sub;
}

/** Aviso de Apple: renovación, cancelación, cobro fallido o devolución. Null si no lo ha firmado Apple. */
export function readNotice(signed: string): Promise<{ purchase: Purchase | null } | null> {
  return eitherPlace(async (from, place) => {
    const { data } = await from.verifyAndDecodeNotification(signed);
    if (!data?.signedTransactionInfo) return { purchase: null };
    const { originalTransactionId } = await from.verifyAndDecodeTransaction(data.signedTransactionInfo);
    return { purchase: originalTransactionId ? { originalId: originalTransactionId, place } : null };
  });
}
