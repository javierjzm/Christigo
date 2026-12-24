import type { AddressInfo } from "node:net";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { connect, getDb } from "@/db";
import { chatUsage, conversation, message, profile, session, subscription, user } from "@/db/schema";
import { ANSWER, fakeOpenRouter } from "../scripts/fake-openrouter.mjs";

vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ set() {} }) }));

type Json = Record<string, any>; // eslint-disable-line
const sent: Json[] = [];
const ai = fakeOpenRouter({ requests: sent });
let token: string;

beforeAll(async () => {
  await new Promise<void>((done) => ai.listen(0, "127.0.0.1", done));
  Object.assign(process.env, {
    BETTER_AUTH_SECRET: "secreto-de-prueba-de-32-caracteres!!", OPENROUTER_API_KEY: "prueba",
    OPENROUTER_BASE_URL: `http://127.0.0.1:${(ai.address() as AddressInfo).port}`,
  });
  delete process.env.DATABASE_URL;
  delete process.env.STRIPE_SECRET_KEY;
  const connection = connect(undefined, "memory://");
  Object.assign(globalThis, { __versoDb: connection });
  await connection.ready;
});
afterAll(() => ai.close());

async function signUp(email: string) {
  const { getAuth } = await import("@/lib/auth");
  const response = await getAuth().handler(new Request("http://localhost:3000/api/auth/sign-up/email", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Ana", email, password: "una-clave-larga" }),
  }));
  return response.headers.get("set-auth-token")!;
}

async function api(method: string, path: string, body?: unknown, auth: string | null = token) {
  const { GET } = await import("@/app/api/v1/[...path]/route");
  const request = new Request(`http://localhost:3000/api/v1/${path}`, {
    method, headers: auth ? { Authorization: `Bearer ${auth}` } : {}, body: body ? JSON.stringify(body) : undefined,
  });
  const response = await GET(request, { params: Promise.resolve({ path: path.split("/") }) });
  return { status: response.status, body: (await response.json()) as Json };
}

async function say(input: unknown, auth = token) {
  const { POST } = await import("@/app/api/v1/chat/route");
  const response = await POST(new Request("http://localhost:3000/api/v1/chat", {
    method: "POST", headers: { Authorization: `Bearer ${auth}` }, body: JSON.stringify(input),
  }));
  const text = await response.text();
  return { status: response.status, events: text.trim().split("\n").map((l) => JSON.parse(l) as Json) };
}

/** Suscripción simulada y permiso para conversar: lo que hace falta para usar la IA. */
async function allowAi(auth = token) {
  await api("POST", "subscription/demo", { interval: "month" }, auth);
  await api("PUT", "chat-consent", { consent: true }, auth);
}

beforeEach(async () => {
  sent.length = 0;
  await getDb().delete(user);
  token = await signUp("ana@example.com");
  await api("PUT", "preferences", { topics: ["calma"], topicsConsent: true, aiConsent: false, timeZone: "Europe/Madrid" });
});

test("sin token o con uno falso no hay acceso", async () => {
  expect((await api("GET", "me", undefined, null)).status).toBe(401);
  expect((await api("GET", "me", undefined, "falso.firma")).status).toBe(401);
  expect((await api("GET", "no-existe")).status).toBe(404);
});

test("los temas exigen permiso", async () => {
  expect(await api("PUT", "preferences", { topics: ["perdon"], topicsConsent: false, aiConsent: false }))
    .toEqual({ status: 400, body: { error: "consent" } });
});

test("las respuestas del quiz exigen permiso, se conservan y se borran al retirarlo", async () => {
  const answers = { motive: "dudas", level: "nada", style: "directo" };
  const base = { topics: [], aiConsent: false };
  expect((await api("PUT", "preferences", { ...base, answers, topicsConsent: false })).status).toBe(400);
  expect((await api("PUT", "preferences", { ...base, answers: { motive: "otra" }, topicsConsent: true })).status).not.toBe(200);
  await api("PUT", "preferences", { ...base, answers, topicsConsent: true });
  // La web guarda temas sin mandar respuestas: no deben perderse.
  await api("PUT", "preferences", { ...base, topics: ["perdon"], topicsConsent: true });
  expect((await api("GET", "me")).body.profile).toMatchObject({ topics: ["perdon"], answers });
  await api("PUT", "preferences", { ...base, topicsConsent: false });
  expect((await getDb().select().from(profile))[0]).toMatchObject({ topics: [], answers: {}, topicsConsentAt: null });
});

test("al cambiar de tema, la lectura de hoy cambia solo si no se ha leído", async () => {
  await api("GET", "today");
  await api("PUT", "preferences", { topics: ["perdon"], topicsConsent: true, aiConsent: false });
  const { reading } = (await api("GET", "today")).body;
  expect(reading.topic).toBe("perdon");
  await api("POST", "today/read", { id: reading.id });
  await api("PUT", "preferences", { topics: ["familia"], topicsConsent: true, aiConsent: false });
  expect((await api("GET", "today")).body.reading).toMatchObject({ id: reading.id, topic: "perdon" });
});

test("el quiz adapta la respuesta, también si no se guarda", async () => {
  await allowAi();
  await api("PUT", "preferences", { topics: ["calma"], answers: { level: "nada" }, topicsConsent: true, aiConsent: false });
  await say({ text: "Hola" });
  expect(sent[0].messages[0].content).toContain("Casi no conoce la Biblia");
  await say({ text: "Hola", answers: { style: "directo", faith: "no", avoid: ["rezar", "culpa"], rhythm: "noche" } });
  const prompt = sent[1].messages[0].content;
  for (const part of ["al grano", "No cree", "debería rezar", "reproche"]) expect(prompt).toContain(part);
  expect(prompt).not.toContain("noche");
  expect((await say({ text: "Hola", answers: { avoid: ["otra"] } })).status).toBe(400);
  expect((await getDb().select().from(profile))[0].answers).toEqual({ level: "nada" });
});

test("lectura, racha, guardados y planes", async () => {
  const today = (await api("GET", "today")).body;
  expect(today.streak).toBe(0);
  const read = (await api("POST", "today/read", { id: today.reading.id })).body;
  expect(read).toMatchObject({ streak: 1, reading: { read: true } });
  expect((await api("POST", "today/extra", { topic: "perdon" })).body.extrasLeft).toBe(0);
  expect((await api("POST", "today/extra", { topic: "perdon" })).status).toBe(409);
  expect((await api("PUT", "favorites", { ref: "PSA 23:1", saved: true })).body).toEqual(["PSA 23:1"]);
  expect((await api("PUT", "plans", { plan: "salmos", day: 1, done: true })).body.salmos).toEqual([1]);
  expect((await api("PUT", "plans", { plan: "rut", day: 1, done: true })).status).toBe(403);
  await api("POST", "subscription/demo", { interval: "month" });
  expect((await api("PUT", "plans", { plan: "rut", day: 1, done: true })).status).toBe(200);
});

test("el camino se anota en la cuenta, y un tema solo si se ha dado permiso", async () => {
  const put = (plan: string, day: number) => api("PUT", "plans", { plan, day, done: true });
  await api("PUT", "preferences", { topics: ["calma"], answers: {}, topicsConsent: true, aiConsent: false });
  expect((await put("jonas", 2)).body.jonas).toEqual([2]);
  expect((await put("calma", 1)).body).toMatchObject({ calma: [1], jonas: [2], salmos: [] });
  for (const [plan, day] of [["jonas", 5], ["jonas", 0], ["perdon", 1], ["toString", 1], ["nada", 1]] as const) expect((await put(plan, day)).status, plan).toBeGreaterThanOrEqual(400);
  await api("PUT", "preferences", { topics: [], answers: {}, topicsConsent: false, aiConsent: false });
  const after = (await api("GET", "plans")).body;
  expect(after.calma).toBeUndefined();
  expect(after.jonas).toEqual([2]);
});

test("las etapas elegidas se guardan en orden, sin repetir ni aceptar lo que no existe", async () => {
  expect((await api("GET", "me")).body.profile.route).toEqual([]);
  expect((await api("PUT", "route", { stages: ["jose", "salmos", "jose", "calma", "nada"] })).body).toEqual(["jose", "salmos"]);
  expect((await api("GET", "me")).body.profile.route).toEqual(["jose", "salmos"]);
  expect((await api("PUT", "plans", { plan: "jose", day: 5, done: true })).body.jose).toEqual([5]);
  expect((await api("PUT", "route", { stages: "jose" })).status).toBe(400);
});

test("conversar exige permiso y retirarlo borra lo hablado", async () => {
  await api("POST", "subscription/demo", { interval: "month" });
  expect(await say({ text: "Hola" })).toMatchObject({ status: 403, events: [{ error: "consent" }] });
  expect(sent).toHaveLength(0);
  await api("PUT", "chat-consent", { consent: true });
  await say({ text: "Hola" });
  expect((await api("GET", "conversations")).body).toHaveLength(1);
  await api("PUT", "chat-consent", { consent: false });
  expect(await getDb().select().from(message)).toEqual([]);
});

test("la conversación llega por partes, se guarda y mantiene el hilo", async () => {
  await allowAi();
  const first = await say({ text: "Me agobia el trabajo", ref: "MAT 6:34" });
  expect(first.events.filter((e) => e.type === "delta").map((e) => e.text).join("")).toBe(ANSWER);
  const done = first.events.at(-1)!;
  expect(done).toMatchObject({ type: "done", left: 49 });
  expect(sent[0]).toMatchObject({ provider: { zdr: true, data_collection: "deny", sort: "price", max_price: { prompt: 0.15, completion: 0.6 } }, model: "deepseek/deepseek-v4.1-flash-1214" });
  expect(sent[0].messages.at(-1).content).toContain("Mateo 6:34");
  expect(JSON.stringify(sent[0])).not.toContain("ana@example.com");

  await say({ text: "Cuéntame más", conversationId: done.conversationId });
  expect(sent[1].messages.map((m: Json) => m.role)).toEqual(["system", "user", "assistant", "user"]);
  const saved = (await api("GET", `conversations/${done.conversationId}`)).body;
  expect(saved.messages.map((m: Json) => m.role)).toEqual(["user", "assistant", "user", "assistant"]);
  expect(saved.messages.map((m: Json) => m.ref)).toEqual(["MAT 6:34", null, null, null]);
  expect(sent[1].messages[1].content).toContain("Mateo 6:34");
});

test("retirar el permiso mientras contesta no deja nada guardado", async () => {
  await allowAi();
  const { chat } = await import("@/lib/chat");
  const [p] = await getDb().select().from(profile);
  const events: Json[] = [];
  for await (const event of chat(p, { text: "Hola" }, new AbortController().signal)) {
    if (events.push(event) === 3) await api("PUT", "chat-consent", { consent: false });
  }
  expect(events.at(-1)).toEqual({ type: "error", code: "consent" });
  expect(await getDb().select().from(conversation)).toEqual([]);
  expect(await getDb().select().from(message)).toEqual([]);
});

test("detener antes de la primera palabra cuenta, para que no se pregunte sin límite", async () => {
  await allowAi();
  const { chat } = await import("@/lib/chat");
  const [p] = await getDb().select().from(profile);
  const stop = new AbortController();
  for await (const event of chat(p, { text: "Hola" }, stop.signal)) if (event.type === "start") stop.abort();
  expect((await api("GET", "me")).body.messagesLeft).toBe(49);
  expect(await getDb().select().from(conversation)).toEqual([]);
});

test("de un pasaje enorme solo se envía el principio", async () => {
  await allowAi();
  await say({ text: "¿Qué dice?", ref: "PSA 119:1-176" });
  const text = sent[0].messages.at(-1).content as string;
  expect(text).toContain("(sigue)");
  expect(text.length).toBeLessThan(6000);
});

test("la sesión dura un año", async () => {
  const [row] = await getDb().select().from(session);
  expect(row.expiresAt.getTime() - Date.now()).toBeGreaterThan(364 * 86_400_000);
});

test("si la IA falla no se gasta el mensaje ni se guarda nada", async () => {
  await allowAi();
  for (const text of ["FALLO", "CORTE"]) {
    expect((await say({ text })).events.at(-1)).toEqual({ type: "error", code: "unavailable" });
  }
  expect((await api("GET", "me")).body.messagesLeft).toBe(50);
  expect(await getDb().select().from(conversation)).toEqual([]);
});

test("el límite diario aguanta envíos simultáneos y no se reinicia al borrar", async () => {
  await allowAi();
  await say({ text: "Hola" });
  await getDb().update(chatUsage).set({ messages: 48 });
  const results = await Promise.all(Array.from({ length: 5 }, () => say({ text: "Hola" })));
  expect(results.filter((r) => r.events.at(-1)!.type === "done")).toHaveLength(2);
  for (const c of (await api("GET", "conversations")).body as unknown as Json[]) await api("DELETE", `conversations/${c.id}`);
  expect((await say({ text: "Hola" })).events).toEqual([{ type: "error", code: "limit" }]);
});

test("sin Premium no se llama a la IA, ni para conversar ni para las notas", async () => {
  await getDb().update(profile).set({ aiConsentAt: new Date() });
  await api("PUT", "chat-consent", { consent: true });
  expect(await say({ text: "Hola" })).toEqual({ status: 403, events: [{ error: "premium" }] });
  expect((await api("GET", "me")).body.messagesLeft).toBe(0);
  expect((await api("GET", "today")).body.reading.source).toBe("guide");
  expect(sent).toHaveLength(0);
  // Al caducar lo pagado se corta la IA, pero lo hablado sigue siendo suyo.
  await allowAi();
  await say({ text: "Hola" });
  await getDb().update(subscription).set({ cancelAtPeriodEnd: true, currentPeriodEnd: new Date(Date.now() - 1000) });
  expect((await say({ text: "Hola" })).status).toBe(403);
  expect((await api("GET", "conversations")).body).toHaveLength(1);
  expect(sent).toHaveLength(1);
});

test("nadie lee ni borra conversaciones ajenas", async () => {
  await allowAi();
  const id = (await say({ text: "Hola" })).events.at(-1)!.conversationId;
  const other = await signUp("eva@example.com");
  await api("PUT", "preferences", { topics: [], topicsConsent: false, aiConsent: false }, other);
  await allowAi(other);
  expect((await api("GET", `conversations/${id}`, undefined, other)).status).toBe(404);
  await api("DELETE", `conversations/${id}`, undefined, other);
  expect((await say({ text: "Hola", conversationId: id }, other)).events).toEqual([{ type: "error", code: "not_found" }]);
  expect(await getDb().select().from(conversation)).toHaveLength(1);
});

test("la nota con IA solo se pide con permiso", async () => {
  await api("POST", "subscription/demo", { interval: "month" });
  await api("GET", "today");
  expect(sent).toHaveLength(0);
  await getDb().update(profile).set({ aiConsentAt: new Date() });
  await api("POST", "today/extra", { topic: "calma" });
  expect((await api("GET", "today")).body.extras[0]).toMatchObject({ source: "ai", question: "¿Qué te llama la atención?" });
  expect((await getDb().select().from(user).where(eq(user.email, "ana@example.com")))).toHaveLength(1);
});
