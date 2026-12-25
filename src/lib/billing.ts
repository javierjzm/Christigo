import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { getDb } from "@/db";
import { subscription } from "@/db/schema";
import { appUrl } from "./env";

export type Interval = "month" | "year";
type Subscription = typeof subscription.$inferSelect;

export const PRICES: Record<Interval, { cents: number; label: string }> = {
  month: { cents: 999, label: "9,99 €" },
  year: { cents: 5999, label: "59,99 €" },
};
/** Diferencia real entre doce meses sueltos y el plan anual. */
export const YEARLY_SAVING_CENTS = PRICES.month.cents * 12 - PRICES.year.cents;

export const FREE_EXTRAS_PER_DAY = 1;
export const PREMIUM_EXTRAS_PER_DAY = 10;

const simulated = () => process.env.NODE_ENV !== "production" || process.env.VERSO_DEMO_BILLING === "1";

/** Cómo se paga en la web. Sin Stripe, el pago se simula en desarrollo. En producción la venta queda cerrada. */
export function billingMode(): "stripe" | "demo" | "off" {
  if (process.env.STRIPE_SECRET_KEY) return "stripe";
  return simulated() ? "demo" : "off";
}
/** Cómo se paga en la app móvil. */
export function appBillingMode(): "apple" | "demo" | "off" {
  if (appleConfig()) return "apple";
  return simulated() ? "demo" : "off";
}
/** Claves de App Store Connect. Sin las cuatro no se puede comprobar ninguna compra. */
export function appleConfig() {
  const { APPLE_KEY_ID: keyId, APPLE_ISSUER_ID: issuerId, APPLE_PRIVATE_KEY: key, APPLE_APP_ID: appId } = process.env;
  return keyId && issuerId && key && appId ? { keyId, issuerId, key: key.replaceAll("\\n", "\n"), appId: Number(appId) } : null;
}

let client: Stripe | undefined;
export const stripe = () => (client ??= new Stripe(process.env.STRIPE_SECRET_KEY!));

const GRACE_MS = 3 * 24 * 60 * 60 * 1000;

export function isPremium(sub: Pick<Subscription, "provider" | "status" | "currentPeriodEnd" | "cancelAtPeriodEnd"> | null, now = new Date()) {
  if (!sub || !["active", "trialing"].includes(sub.status)) return false;
  // La simulación se renueva sola mientras no se cancele.
  if (sub.provider === "demo" && !sub.cancelAtPeriodEnd) return true;
  // Margen para que llegue el aviso de renovación de Stripe o de Apple.
  const grace = sub.cancelAtPeriodEnd ? 0 : GRACE_MS;
  return sub.currentPeriodEnd.getTime() + grace > now.getTime();
}

export function addInterval(from: Date, interval: Interval) {
  const months = interval === "year" ? 12 : 1;
  const end = new Date(from);
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(day, lastDay));
  return end;
}

export async function saveSubscription(values: typeof subscription.$inferInsert) {
  const row = { ...values, updatedAt: new Date() };
  await getDb().insert(subscription).values(row).onConflictDoUpdate({ target: subscription.userId, set: row });
}

/** Una fila que antes era de Apple no debe seguir recibiendo sus avisos. */
const NOT_APPLE = { appleOriginalId: null, appleEnvironment: null, nextInterval: null };

export async function createStripeCheckout(user: { id: string; email: string }, interval: Interval) {
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    client_reference_id: user.id,
    customer_email: user.email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: PRICES[interval].cents,
        recurring: { interval },
        product_data: { name: interval === "year" ? "Christigo Premium anual" : "Christigo Premium mensual" },
      },
    }],
    subscription_data: { metadata: { userId: user.id } },
    success_url: `${appUrl()}/suscripcion/vuelta?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl()}/suscripcion`,
  });
  if (!session.url) throw new Error("Stripe no devolvió la página de pago");
  return session.url;
}

/** Copia el estado de Stripe. Se puede repetir con el mismo aviso sin efectos extra. */
export async function syncStripeSubscription(id: string) {
  const sub = await stripe().subscriptions.retrieve(id);
  const userId = sub.metadata.userId;
  const item = sub.items.data[0];
  if (!userId || !item) return;

  const [current] = await getDb().select().from(subscription).where(eq(subscription.userId, userId));
  // Un aviso tardío de una suscripción antigua no debe pisar la vigente.
  if (current?.stripeSubscriptionId && current.stripeSubscriptionId !== sub.id && isPremium(current)
    && !["active", "trialing"].includes(sub.status)) return;

  await saveSubscription({
    userId,
    ...NOT_APPLE,
    provider: "stripe",
    interval: item.price.recurring?.interval === "year" ? "year" : "month",
    status: sub.status,
    stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripeSubscriptionId: sub.id,
    currentPeriodEnd: new Date(item.current_period_end * 1000),
    cancelAtPeriodEnd: sub.cancel_at_period_end || sub.cancel_at !== null,
  });
}

export async function startDemoSubscription(userId: string, interval: Interval) {
  await saveSubscription({
    userId, ...NOT_APPLE, provider: "demo", interval, status: "active",
    stripeCustomerId: null, stripeSubscriptionId: null,
    currentPeriodEnd: addInterval(new Date(), interval), cancelAtPeriodEnd: false,
  });
}

/** Cancelar detiene la renovación y mantiene el acceso ya pagado. */
export async function setCancelAtPeriodEnd(userId: string, cancel: boolean) {
  const db = getDb();
  const [sub] = await db.select().from(subscription).where(eq(subscription.userId, userId));
  // Lo que se paga en Apple solo se cancela en Apple.
  if (!sub || sub.provider === "apple") return;
  if (sub.provider === "stripe" && sub.stripeSubscriptionId) {
    await stripe().subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: cancel });
  }
  // La simulación se renueva en silencio: al cancelar, el fin debe quedar en el futuro.
  let end = sub.currentPeriodEnd;
  while (sub.provider === "demo" && end <= new Date()) end = addInterval(end, sub.interval);
  await db.update(subscription)
    .set({ cancelAtPeriodEnd: cancel, currentPeriodEnd: end, updatedAt: new Date() })
    .where(eq(subscription.userId, userId));
}

/** Al borrar la cuenta no debe quedar ningún cobro activo. */
export async function endSubscriptionNow(userId: string) {
  const [sub] = await getDb().select().from(subscription).where(eq(subscription.userId, userId));
  if (sub?.provider !== "stripe" || !sub.stripeSubscriptionId || sub.status === "canceled") return;
  await stripe().subscriptions.cancel(sub.stripeSubscriptionId);
}
