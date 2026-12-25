import { randomInt } from "node:crypto";
import { and, count, desc, eq, gte, isNotNull, isNull, sql } from "drizzle-orm";
import { TOPICS, topicById, type Topic } from "@/content/topics";
import { getDb } from "@/db";
import { profile, reading } from "@/db/schema";
import { FREE_EXTRAS_PER_DAY, PREMIUM_EXTRAS_PER_DAY } from "./billing";
import { addDays, localDate } from "./dates";
import { findProfile } from "./member";
import { aiAvailable } from "./openrouter";
import { aiReflection, guideReflection } from "./reflection";
import { track } from "./spend";

type Profile = typeof profile.$inferSelect;
export type Reading = typeof reading.$inferSelect;

const pick = <T,>(items: T[]) => items[randomInt(items.length)];

async function compose(p: Profile, premium: boolean, topic: Topic, today: string) {
  const recent = await getDb().select({ ref: reading.ref }).from(reading)
    .where(and(eq(reading.userId, p.userId), gte(reading.date, addDays(today, -30))))
    .orderBy(desc(reading.createdAt));
  const seen = recent.map((r) => r.ref);
  const fresh = topic.passages.filter((x) => !seen.includes(x.ref));
  // Si ya han salido todos, vuelve el que hace más tiempo que no aparece.
  const oldest = [...topic.passages].sort((a, b) => seen.indexOf(b.ref) - seen.indexOf(a.ref)).slice(0, 1);
  const candidates = fresh.length ? fresh : oldest;
  const ai = premium && p.aiConsentAt && aiAvailable() ? await aiReflection(topic, candidates, track(p, "note")) : null;
  return ai ?? guideReflection(topic, pick(candidates), randomInt(1000));
}

export async function findDaily(userId: string, date: string) {
  const [row] = await getDb().select().from(reading)
    .where(and(eq(reading.userId, userId), eq(reading.date, date), eq(reading.kind, "daily")));
  return row ?? null;
}

export async function getDaily(p: Profile, premium: boolean): Promise<Reading> {
  const today = localDate(p.timeZone);
  const existing = await findDaily(p.userId, today);
  if (existing) return existing;

  const chosen = TOPICS.filter((t) => p.topics.includes(t.id));
  const topic = pick(chosen.length ? chosen : TOPICS);
  const content = await compose(p, premium, topic, today);
  // Dos pestañas a la vez: gana la primera y ambas muestran la misma lectura.
  await getDb().insert(reading)
    .values({ userId: p.userId, date: today, kind: "daily", topic: topic.id, ...content })
    .onConflictDoNothing();
  return (await findDaily(p.userId, today))!;
}

/**
 * Si cambian los temas y la lectura de hoy sigue sin leer, pasa a uno de los nuevos. Usa la nota de
 * Christigo: con la de IA, cambiar de tema muchas veces gastaría sin límite.
 */
export async function followTopics(userId: string) {
  const p = await findProfile(userId);
  if (!p?.topics.length) return;
  const daily = await findDaily(userId, localDate(p.timeZone));
  if (!daily || daily.readAt || p.topics.includes(daily.topic)) return;
  const topic = topicById(pick(p.topics));
  if (!topic) return;
  await getDb().update(reading)
    .set({ topic: topic.id, ...guideReflection(topic, pick(topic.passages), randomInt(1000)) })
    .where(and(eq(reading.id, daily.id), isNull(reading.readAt)));
}

export const extrasLimit = (premium: boolean) => (premium ? PREMIUM_EXTRAS_PER_DAY : FREE_EXTRAS_PER_DAY);

export async function getExtras(userId: string, date: string) {
  return getDb().select().from(reading)
    .where(and(eq(reading.userId, userId), eq(reading.date, date), eq(reading.kind, "extra")))
    .orderBy(desc(reading.createdAt));
}

/** Devuelve false si ya se ha alcanzado el límite del día. */
export async function addExtra(p: Profile, premium: boolean, topicId: string) {
  const topic = topicById(topicId);
  if (!topic) return false;
  const today = localDate(p.timeZone);
  const used = async (db: Pick<ReturnType<typeof getDb>, "select">) => {
    const [row] = await db.select({ n: count() }).from(reading)
      .where(and(eq(reading.userId, p.userId), eq(reading.date, today), eq(reading.kind, "extra")));
    return row.n;
  };
  if ((await used(getDb())) >= extrasLimit(premium)) return false;
  const content = await compose(p, premium, topic, today);
  return getDb().transaction(async (tx) => {
    // El bloqueo evita superar el límite con varias peticiones simultáneas.
    await tx.execute(sql`select 1 from ${profile} where ${profile.userId} = ${p.userId} for update`);
    if ((await used(tx)) >= extrasLimit(premium)) return false;
    await tx.insert(reading).values({ userId: p.userId, date: today, kind: "extra", topic: topic.id, ...content });
    return true;
  });
}

export async function getReadDates(userId: string) {
  const rows = await getDb().selectDistinct({ date: reading.date }).from(reading)
    .where(and(eq(reading.userId, userId), eq(reading.kind, "daily"), isNotNull(reading.readAt)));
  return rows.map((r) => r.date);
}
