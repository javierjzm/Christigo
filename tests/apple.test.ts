import { generateKeyPairSync, sign, X509Certificate, type KeyObject } from "node:crypto";
import type { AddressInfo } from "node:net";
import { eq } from "drizzle-orm";
import { KJUR } from "jsrsasign";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { PRODUCTS } from "@/content/plans";
import { getDb } from "@/db";
import { conversation, favorite, memory, profile, subscription, user } from "@/db/schema";
import { MAX_ACCOUNTS } from "@/lib/apple";
import { fakeOpenRouter } from "../scripts/fake-openrouter.mjs";
import { testDatabase } from "./connect";

vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ set() {} }) }));

type Json = Record<string, any>; // eslint-disable-line

// Una cadena de certificados con la misma forma que la de Apple, creada aquí y ahora.
const chain = vi.hoisted(() => ({ roots: [] as Buffer[] }));
vi.mock("@/lib/apple-root", () => ({ APPLE_ROOTS: chain.roots }));

const pair = () => generateKeyPairSync("ec", { namedCurve: "P-256" });
const pem = (key: KeyObject) => key.export({ type: key.type === "private" ? "pkcs8" : "spki", format: "pem" }) as string;
function certificate(name: string, key: KeyObject, issuer: string, signer: KeyObject, extensions: object[]) {
  const made = new KJUR.asn1.x509.Certificate({
    version: 3, serial: { int: Math.floor(Math.random() * 1e9) }, issuer: { str: `/CN=${issuer}` }, subject: { str: `/CN=${name}` },
    notbefore: "200101000000Z", notafter: "491231235959Z", sbjpubkey: pem(key), ext: extensions, sigalg: "SHA256withECDSA", cakey: pem(signer),
  } as never);
  return new X509Certificate(made.getPEM()).raw;
}
function makeChain() {
  const [root, middle, leaf] = [pair(), pair(), pair()];
  const ca = { extname: "basicConstraints", critical: true, cA: true };
  const mark = (oid: string) => ({ extname: oid, extn: "0500" });
  const certs = [
    certificate("Hoja", leaf.publicKey, "Intermedio", middle.privateKey, [mark("1.2.840.113635.100.6.11.1")]),
    certificate("Intermedio", middle.publicKey, "Raiz", root.privateKey, [ca, mark("1.2.840.113635.100.6.2.1")]),
    certificate("Raiz", root.publicKey, "Raiz", root.privateKey, [ca]),
  ];
  const signed = (payload: object) => {
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const text = `${part({ alg: "ES256", x5c: certs.map((c) => c.toString("base64")) })}.${part(payload)}`;
    return `${text}.${sign("sha256", Buffer.from(text), { key: leaf.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
  };
  return { root: certs[2], signed };
}
const apple = makeChain();
const stranger = makeChain();
chain.roots.push(apple.root);

const DAY = 86_400_000;
type Sale = { status: number; product: string; next?: string; renews: boolean; ends: number; place: string; grace?: number };
/** Lo que sabe Apple, por número de compra. */
const sales = new Map<string, Sale>();
const month = (more: Partial<Sale> = {}): Sale => ({ status: 1, product: PRODUCTS.month, renews: true, ends: Date.now() + 30 * DAY, place: "Production", ...more });
const bought = (id: string, sale: Sale, more = {}, by = apple) => by.signed({
  bundleId: "app.christigo.lectura", environment: sale.place, originalTransactionId: id, transactionId: `${id}1`, productId: sale.product,
  expiresDate: sale.ends, signedDate: Date.now(), type: "Auto-Renewable Subscription", inAppOwnershipType: "PURCHASED", ...more,
});
const notice = (id: string, by = apple) => {
  const sale = sales.get(id)!;
  return by.signed({ notificationType: "DID_RENEW", version: "2.0", signedDate: Date.now(), notificationUUID: "uno",
    data: { bundleId: "app.christigo.lectura", appAppleId: 123, environment: sale.place, signedTransactionInfo: bought(id, sale, {}, by) } });
};

let appleDown = false;
const asked: string[] = [];
const realFetch = globalThis.fetch;
const ai = fakeOpenRouter({ requests: [] });
beforeAll(async () => {
  await new Promise<void>((done) => ai.listen(0, "127.0.0.1", done));
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (!url.hostname.endsWith("storekit.apple.com") && !url.hostname.endsWith("storekit-sandbox.apple.com")) return realFetch(input, init);
    asked.push(url.hostname);
    if (appleDown) return new Response("", { status: 500 });
    const id = url.pathname.split("/").pop()!;
    const sale = sales.get(id);
    if (!sale) return Response.json({ errorCode: 4040010, errorMessage: "Transaction id not found." }, { status: 404 });
    return Response.json({ environment: sale.place, bundleId: "app.christigo.lectura", data: [{ subscriptionGroupIdentifier: "1", lastTransactions: [{
      originalTransactionId: id, status: sale.status, signedTransactionInfo: bought(id, sale),
      signedRenewalInfo: apple.signed({ environment: sale.place, originalTransactionId: id, productId: sale.product, autoRenewProductId: sale.next ?? sale.product,
        autoRenewStatus: sale.renews ? 1 : 0, signedDate: Date.now(), ...(sale.grace && { gracePeriodExpiresDate: sale.grace }) }),
    }] }] });
  });
  Object.assign(process.env, {
    BETTER_AUTH_SECRET: "secreto-de-prueba-de-32-caracteres!!", OPENROUTER_API_KEY: "prueba", OPENROUTER_BASE_URL: `http://127.0.0.1:${(ai.address() as AddressInfo).port}`,
    APPLE_KEY_ID: "CLAVE", APPLE_ISSUER_ID: "emisor", APPLE_APP_ID: "123", APPLE_PRIVATE_KEY: pem(pair().privateKey).replaceAll("\n", "\\n"),
  });
  delete process.env.DATABASE_URL;
  delete process.env.STRIPE_SECRET_KEY;
  const connection = await testDatabase();
  Object.assign(globalThis, { __versoDb: connection });
  await connection.ready;
});
afterAll(() => { ai.close(); vi.unstubAllGlobals(); });
beforeEach(async () => { sales.clear(); asked.length = 0; appleDown = false; await getDb().delete(user); });
afterEach(() => vi.restoreAllMocks());

async function api(method: string, path: string, body?: unknown, auth?: string) {
  const { GET } = await import("@/app/api/v1/[...path]/route");
  const response = await GET(new Request(`http://localhost:3000/api/v1/${path}`, {
    method, headers: auth ? { Authorization: `Bearer ${auth}` } : {}, body: body ? JSON.stringify(body) : undefined,
  }), { params: Promise.resolve({ path: path.split("/") }) });
  return { status: response.status, body: (await response.json()) as Json };
}
async function auth(path: string, body: object) {
  const { getAuth } = await import("@/lib/auth");
  const response = await getAuth().handler(new Request(`http://localhost:3000/api/auth/${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }));
  return { status: response.status, token: response.headers.get("set-auth-token") ?? "" };
}
const signUp = async (email: string) => (await auth("sign-up/email", { name: "Ana", email, password: "una-clave-larga" })).token;
const claim = (id: string, token?: string, by = true) => api("POST", "subscription/apple", { purchase: bought(id, sales.get(id)!), asked: by }, token);
const me = async (token: string) => (await api("GET", "me", undefined, token)).body;
async function tell(signedPayload: string) {
  const { POST } = await import("@/app/api/apple/notifications/route");
  return POST(new Request("http://localhost:3000/api/apple/notifications", { method: "POST", body: JSON.stringify({ signedPayload }) }));
}

test("comprar con cuenta da Premium, y repetir la misma compra no cambia nada", async () => {
  const token = await signUp("ana@example.com");
  sales.set("100", month());
  expect((await api("GET", "store")).body).toEqual({ mode: "apple" });
  expect((await claim("100", token)).body).toEqual({ result: "ready" });
  expect((await claim("100", token)).body).toEqual({ result: "ready" });
  expect(await me(token)).toMatchObject({ premium: true, guest: false, subscription: { provider: "apple", interval: "month", cancelled: false, next: null } });
  expect(await getDb().select().from(subscription)).toHaveLength(1);
  // Se cancela en Apple, no aquí.
  await api("PUT", "preferences", { topics: [], topicsConsent: false, aiConsent: false }, token);
  expect(await api("POST", "subscription/cancel", undefined, token)).toEqual({ status: 409, body: { error: "apple" } });
  expect((await api("POST", "subscription/demo", { interval: "year" }, token)).status).toBe(403);
});

test("solo vale lo que firma Apple, para esta app y sin compartir en familia", async () => {
  const token = await signUp("ana@example.com");
  const sale = month();
  sales.set("100", sale);
  const send = async (purchase: string) => (await api("POST", "subscription/apple", { purchase, asked: true }, token)).status;
  const good = bought("100", sale);
  const [head, , tail] = good.split(".");
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(good.split(".")[1], "base64url").toString()), originalTransactionId: "999" })).toString("base64url");
  for (const bad of [
    "nada", `${head}.${forged}.${tail}`, bought("100", sale, {}, stranger), bought("100", sale, { bundleId: "otra.app" }),
    bought("100", sale, { productId: "otro.producto" }), bought("100", sale, { inAppOwnershipType: "FAMILY_SHARED" }), bought("100", { ...sale, place: "Xcode" }),
  ]) expect(await send(bad)).toBe(400);
  expect(asked).toEqual([]);
  expect((await me(token)).premium).toBe(false);
  expect((await tell(notice("100", stranger))).status).toBe(400);
});

test("una compra antigua o devuelta no sirve, aunque la firma sea buena", async () => {
  const token = await signUp("ana@example.com");
  const old = bought("100", month());
  for (const sale of [month({ status: 2, ends: Date.now() - DAY }), month({ status: 5 }), month({ status: 3, ends: Date.now() - DAY })]) {
    sales.set("100", sale);
    expect((await api("POST", "subscription/apple", { purchase: old, asked: true }, token)).body).toEqual({ result: "expired" });
  }
  sales.delete("100");
  expect((await api("POST", "subscription/apple", { purchase: old, asked: true }, token)).body).toEqual({ result: "expired" });
  // Nadie se queda con una cuenta vacía por mandarla sin sesión.
  expect((await api("POST", "subscription/apple", { purchase: old, asked: true })).body).toEqual({ result: "expired" });
  expect(await getDb().select().from(user)).toHaveLength(1);
  expect((await me(token)).premium).toBe(false);
});

test("si Apple no contesta, no se da ni se quita nada", async () => {
  const token = await signUp("ana@example.com");
  sales.set("100", month());
  await claim("100", token);
  appleDown = true;
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect((await claim("100", token)).status).toBe(500);
  await expect(tell(notice("100"))).rejects.toThrow();
  expect((await me(token)).premium).toBe(true);
});

test("la tienda de pruebas también vale, y se pregunta a la suya", async () => {
  const token = await signUp("ana@example.com");
  sales.set("100", month({ place: "Sandbox" }));
  expect((await claim("100", token)).body).toEqual({ result: "ready" });
  expect(asked).toEqual(["api.storekit-sandbox.apple.com"]);
  sales.set("200", month());
  await claim("200", token);
  expect(asked[1]).toBe("api.storekit.apple.com");
});

test("los avisos de Apple cambian el plan, lo cancelan y lo retiran si se devuelve el dinero", async () => {
  const token = await signUp("ana@example.com");
  sales.set("100", month());
  await claim("100", token);
  const after = async (sale: Sale) => { sales.set("100", sale); expect((await tell(notice("100"))).status).toBe(200); return me(token); };
  expect((await after(month({ next: PRODUCTS.year }))).subscription).toMatchObject({ interval: "month", next: "year" });
  expect((await after(month({ product: PRODUCTS.year }))).subscription).toMatchObject({ interval: "year", next: null });
  expect(await after(month({ renews: false }))).toMatchObject({ premium: true, subscription: { cancelled: true } });
  // El cobro falla: primero hay unos días de margen y después se pausa.
  const grace = Date.now() + 5 * DAY;
  const waiting = await after(month({ status: 4, ends: Date.now() - DAY, grace }));
  expect(waiting.premium).toBe(true);
  expect(new Date(waiting.subscription.endsAt).getTime()).toBe(grace);
  expect((await after(month({ status: 3, ends: Date.now() - DAY }))).premium).toBe(false);
  expect((await after(month())).premium).toBe(true);
  expect((await after(month({ status: 5 }))).premium).toBe(false);
  // Un aviso de una compra que nadie ha reclamado no da error ni crea nada.
  sales.set("300", month());
  expect((await tell(notice("300"))).status).toBe(200);
  expect(await getDb().select().from(subscription)).toHaveLength(1);
});

test("si no llega el aviso de renovación, se pregunta a Apple una vez por hora", async () => {
  const token = await signUp("ana@example.com");
  sales.set("100", month());
  await claim("100", token);
  const past = { currentPeriodEnd: new Date(Date.now() - 4 * DAY) };
  await getDb().update(subscription).set({ ...past, updatedAt: new Date(Date.now() - 2 * 3600_000) });
  asked.length = 0;
  expect((await me(token)).premium).toBe(true);
  expect(asked).toHaveLength(1);
  await getDb().update(subscription).set(past);
  expect((await me(token)).premium).toBe(false);
  expect(asked).toHaveLength(1);
});

test("se compra sin cuenta, y después se le pone correo sin perder nada", async () => {
  sales.set("100", month());
  const { token } = (await claim("100")).body;
  expect(await me(token)).toMatchObject({ premium: true, guest: true, email: "", confirmEmail: false });
  await api("PUT", "preferences", { topics: ["calma"], topicsConsent: true, aiConsent: false }, token);
  await api("PUT", "favorites", { ref: "PSA 23:1-6", saved: true }, token);
  expect((await api("GET", "export", undefined, token)).body.cuenta.correo).toBeNull();

  await signUp("bea@example.com");
  const input = { name: "Ana", email: "Ana@Example.com", password: "una-clave-larga" };
  expect(await api("PUT", "guest", { ...input, email: "bea@example.com" }, token)).toEqual({ status: 409, body: { error: "USER_ALREADY_EXISTS" } });
  expect((await api("PUT", "guest", { ...input, password: "corta" }, token)).status).toBe(400);
  expect((await api("PUT", "guest", input, token)).status).toBe(200);
  expect(await me(token)).toMatchObject({ name: "Ana", email: "ana@example.com", guest: false, premium: true });
  // Ya es una cuenta normal: ni se vuelve a nombrar ni se borra sin contraseña.
  expect((await api("PUT", "guest", input, token)).status).toBe(409);
  expect((await api("DELETE", "guest", undefined, token)).status).toBe(409);
  const again = await auth("sign-in/email", { email: "ana@example.com", password: "una-clave-larga" });
  expect((await api("GET", "favorites", undefined, again.token)).body).toEqual(["PSA 23:1-6"]);
});

test("una renovación que llega sola no pasa Premium a otra cuenta; restaurar, sí", async () => {
  const ana = await signUp("ana@example.com");
  const bea = await signUp("bea@example.com");
  sales.set("100", month());
  await claim("100", ana);
  expect((await claim("100", bea, false)).body).toEqual({ result: "elsewhere" });
  expect((await claim("100", undefined, false)).body).toEqual({ result: "elsewhere" });
  expect((await me(bea)).premium).toBe(false);
  expect((await claim("100", bea)).body).toEqual({ result: "ready" });
  expect([(await me(ana)).premium, (await me(bea)).premium]).toEqual([true, true]);
  // Una compra que se quedó a medias, sin dueño, se recoge al abrir la app.
  sales.set("200", month());
  expect((await claim("200", undefined, false)).body).toMatchObject({ result: "ready", token: expect.any(String) });
});

test("una compra vale para tres cuentas como mucho", async () => {
  sales.set("100", month());
  const tokens: string[] = [];
  for (let i = 0; i <= MAX_ACCOUNTS; i++) {
    tokens.push(await signUp(`c${i}@example.com`));
    await claim("100", tokens[i]);
  }
  expect(await Promise.all(tokens.map(async (t) => (await me(t)).premium))).toEqual([false, true, true, true]);
});

test("quien compró sin cuenta entra en la suya y se lleva lo que hizo", async () => {
  sales.set("100", month());
  const { token } = (await claim("100")).body;
  const base = { topics: [], topicsConsent: false, aiConsent: false };
  await api("PUT", "preferences", base, token);
  await api("PUT", "chat-consent", { consent: true }, token);
  await api("PUT", "memory-consent", { consent: true }, token);
  for (const ref of ["PSA 23:1-6", "PSA 121:1-8"]) expect((await api("PUT", "favorites", { ref, saved: true }, token)).status).toBe(200);
  const [guest] = await getDb().select().from(user);
  await getDb().insert(conversation).values({ userId: guest.id, title: "Jonás" });
  await getDb().insert(memory).values({ userId: guest.id, text: "Lee por la noche" });

  const ana = await signUp("ana@example.com");
  await api("PUT", "preferences", base, ana);
  await api("PUT", "favorites", { ref: "PSA 23:1-6", saved: true }, ana);
  expect((await api("POST", "guest/join", { token: "falso.token" }, ana)).status).toBe(409);
  expect((await api("POST", "guest/join", { token: ana }, ana)).status).toBe(409);
  expect((await api("POST", "guest/join", { token }, ana)).status).toBe(200);
  expect(await me(ana)).toMatchObject({ premium: true, profile: { chatConsent: true, memoryConsent: true } });
  expect((await api("GET", "conversations", undefined, ana)).body).toHaveLength(1);
  expect((await api("GET", "memories", undefined, ana)).body).toHaveLength(1);
  expect((await api("GET", "favorites", undefined, ana)).body).toHaveLength(2);
  expect((await api("GET", "me", undefined, token)).status).toBe(401);
  expect(await getDb().select().from(user)).toHaveLength(1);
});

test("borrar la cuenta sin correo lo borra todo, y la compra se puede volver a usar", async () => {
  sales.set("100", month());
  const { token } = (await claim("100")).body;
  await api("PUT", "preferences", { topics: ["calma"], topicsConsent: true, aiConsent: false }, token);
  expect((await api("DELETE", "guest", undefined, token)).status).toBe(200);
  for (const table of [user, profile, favorite, subscription]) expect(await getDb().select().from(table)).toEqual([]);
  expect((await claim("100")).body.result).toBe("ready");
  expect((await getDb().select().from(subscription).where(eq(subscription.appleOriginalId, "100")))).toHaveLength(1);
});
