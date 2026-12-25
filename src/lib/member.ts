import { and, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { z } from "zod";
import { STAGE_IDS, STORY_PARTS } from "@/content/journey";
import { PLANS, planById } from "@/content/plans";
import { hasAnswers, readAnswers } from "@/content/quiz";
import { TOPIC_IDS, topicById } from "@/content/topics";
import { getDb } from "@/db";
import { favorite, planProgress, profile, reading } from "@/db/schema";
import { getPassage } from "./bible";
import { isTimeZone, localDate } from "./dates";

// Operaciones de una persona sobre sus datos. Las usan las acciones de la web y la API del móvil,
// que ya han comprobado la sesión.

type Profile = typeof profile.$inferSelect;
export const AnswersInput = z.record(z.string(), z.unknown()).transform((value, ctx) => {
  const { answers, wrong } = readAnswers(value);
  for (const key of wrong) ctx.addIssue({ code: "custom", path: [key], message: "Respuesta desconocida" });
  return answers;
});
export const PreferencesInput = z.object({
  topics: z.array(z.string()).max(20),
  /** Sin este campo se conservan las respuestas que hubiera. */
  answers: AnswersInput.optional(),
  /** Permiso para guardar los temas y las respuestas. */
  topicsConsent: z.boolean(),
  aiConsent: z.boolean(),
  timeZone: z.string().optional(),
});
export type Preferences = z.infer<typeof PreferencesInput>;

export async function findProfile(userId: string) {
  const [row] = await getDb().select().from(profile).where(eq(profile.userId, userId));
  return row ?? null;
}

/** Devuelve false si hay temas o respuestas sin permiso para guardarlos. */
export async function writePreferences(userId: string, input: Preferences) {
  const topics = TOPIC_IDS.filter((id) => input.topics.includes(id));
  const current = await findProfile(userId);
  const answers = input.answers ?? (input.topicsConsent ? current?.answers : undefined) ?? {};
  const personal = topics.length > 0 || hasAnswers(answers);
  if (personal && !input.topicsConsent) return false;
  const values = {
    topics,
    answers,
    topicsConsentAt: personal ? (current?.topicsConsentAt ?? new Date()) : null,
    aiConsentAt: input.aiConsent ? (current?.aiConsentAt ?? new Date()) : null,
    ...(input.timeZone && isTimeZone(input.timeZone) ? { timeZone: input.timeZone } : {}),
  };
  await getDb().insert(profile).values({ userId, ...values })
    .onConflictDoUpdate({ target: profile.userId, set: values });
  // Lo leído de un tema dice que ese tema interesaba: se va con él.
  const gone = TOPIC_IDS.filter((id) => !topics.includes(id));
  if (gone.length) await getDb().delete(planProgress).where(and(eq(planProgress.userId, userId), inArray(planProgress.planId, gone)));
  return true;
}

export async function markReadingDone(p: Profile, id: string) {
  if (!z.uuid().safeParse(id).success) return;
  await getDb().update(reading).set({ readAt: new Date() }).where(and(
    eq(reading.id, id), eq(reading.userId, p.userId),
    eq(reading.date, localDate(p.timeZone)), isNull(reading.readAt),
  ));
}

export async function listFavorites(userId: string) {
  const rows = await getDb().select({ ref: favorite.ref }).from(favorite)
    .where(eq(favorite.userId, userId)).orderBy(desc(favorite.createdAt));
  return rows.map((r) => r.ref);
}

export async function setFavorite(userId: string, ref: unknown, saved: boolean) {
  if (typeof ref !== "string" || !getPassage(ref).length) return false;
  if (saved) await getDb().insert(favorite).values({ userId, ref }).onConflictDoNothing();
  else await getDb().delete(favorite).where(and(eq(favorite.userId, userId), eq(favorite.ref, ref)));
  return true;
}

/** Partes completadas de cada plan, historia y tema. Los planes salen siempre; lo demás, si se ha empezado. */
export async function listPlanDays(userId: string) {
  const rows = await getDb().select().from(planProgress).where(eq(planProgress.userId, userId));
  const ids = new Set([...PLANS.map((plan) => plan.id), ...rows.map((r) => r.planId)]);
  return Object.fromEntries([...ids].map((id) => [
    id, rows.filter((r) => r.planId === id).map((r) => r.day).sort((a, b) => a - b),
  ]));
}

export async function setPlanDay(userId: string, premium: boolean, planId: string, day: number, done: boolean) {
  const plan = planById(planId);
  if (plan?.premium && !premium) return false;
  let parts = plan?.days.length ?? (Object.hasOwn(STORY_PARTS, planId) ? STORY_PARTS[planId] : 0);
  // Un tema solo se anota si la persona ha dado permiso para guardarlo.
  if (!parts && (await findProfile(userId))?.topics.includes(planId)) parts = topicById(planId)?.passages.length ?? 0;
  if (!Number.isInteger(day) || day < 1 || day > parts) return false;
  if (done) await getDb().insert(planProgress).values({ userId, planId, day }).onConflictDoNothing();
  else {
    await getDb().delete(planProgress).where(and(
      eq(planProgress.userId, userId), eq(planProgress.planId, planId), eq(planProgress.day, day),
    ));
  }
  return true;
}

/** Etapas del camino, en el orden en que se han elegido. Lo que no existe se descarta. */
export async function setRoute(userId: string, stages: string[]) {
  const route = [...new Set(stages)].filter((id) => STAGE_IDS.includes(id));
  await getDb().update(profile).set({ route }).where(eq(profile.userId, userId));
  return route;
}

export async function progressTotals(userId: string) {
  const [days, [saved]] = await Promise.all([
    listPlanDays(userId),
    getDb().select({ n: count() }).from(favorite).where(eq(favorite.userId, userId)),
  ]);
  return { plansDone: PLANS.filter((p) => days[p.id].length >= p.days.length).length, favorites: saved.n };
}
