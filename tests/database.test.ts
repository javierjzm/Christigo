import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { TOPICS } from "@/content/topics";
import { getDb } from "@/db";
import { profile, reading, user } from "@/db/schema";
import { setCancelAtPeriodEnd, startDemoSubscription } from "@/lib/billing";
import { localDate } from "@/lib/dates";
import { addExtra, getDaily, getExtras } from "@/lib/readings";
import { subscription } from "@/db/schema";
import { testDatabase } from "./connect";

const p = {
  userId: "ana", answers: {}, route: [], topics: ["calma"], topicsConsentAt: new Date(), aiConsentAt: null, chatConsentAt: null, memoryConsentAt: null, timeZone: "Europe/Madrid",
  reminderHour: null, lastReminderDate: null, createdAt: new Date(),
};

beforeAll(async () => {
  delete process.env.DATABASE_URL;
  delete process.env.OPENROUTER_API_KEY;
  const connection = await testDatabase();
  Object.assign(globalThis, { __versoDb: connection });
  await connection.ready;
});

beforeEach(async () => {
  await getDb().delete(user);
  await getDb().insert(user).values({ id: "ana", name: "Ana", email: "ana@example.com" });
  await getDb().insert(profile).values(p);
});

test("la lectura diaria es única aunque se pida varias veces a la vez", async () => {
  const all = await Promise.all([getDaily(p, false), getDaily(p, false), getDaily(p, false)]);
  expect(new Set(all.map((r) => r.id)).size).toBe(1);
  expect(all[0].topic).toBe("calma");
  expect(all[0].source).toBe("guide");
});

test("no repite pasajes mientras queden sin leer", async () => {
  const total = TOPICS.find((t) => t.id === "calma")!.passages.length;
  for (let i = 0; i < total; i++) expect(await addExtra(p, true, "calma")).toBe(true);
  const refs = (await getExtras("ana", localDate(p.timeZone))).map((r) => r.ref);
  expect(new Set(refs).size).toBe(total);
  expect(await addExtra(p, true, "calma")).toBe(true);
});

test("el límite de extras aguanta peticiones simultáneas", async () => {
  const results = await Promise.all(Array.from({ length: 5 }, () => addExtra(p, false, "gratitud")));
  expect(results.filter(Boolean)).toHaveLength(1);
  expect(await addExtra(p, true, "tema-inventado")).toBe(false);
});

test("cancelar conserva el periodo y se puede reactivar", async () => {
  await startDemoSubscription("ana", "month");
  await setCancelAtPeriodEnd("ana", true);
  const [sub] = await getDb().select().from(subscription);
  expect(sub.cancelAtPeriodEnd).toBe(true);
  expect(sub.currentPeriodEnd.getTime()).toBeGreaterThan(Date.now());
  await setCancelAtPeriodEnd("ana", false);
  expect((await getDb().select().from(subscription))[0].cancelAtPeriodEnd).toBe(false);
});

test("borrar el usuario borra sus datos", async () => {
  await getDaily(p, false);
  await getDb().delete(user).where(eq(user.id, "ana"));
  expect(await getDb().select().from(reading)).toEqual([]);
  expect(await getDb().select().from(profile)).toEqual([]);
});
