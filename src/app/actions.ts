"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { profile, pushSubscription } from "@/db/schema";
import * as billing from "@/lib/billing";
import { isTimeZone } from "@/lib/dates";
import { markReadingDone, setFavorite, setPlanDay, writePreferences } from "@/lib/member";
import { addExtra } from "@/lib/readings";
import { sendTestReminder } from "@/lib/reminders";
import { getSubscription, requireMember, requireUser } from "@/lib/session";

const Interval = z.enum(["month", "year"]);

// --- Preferencias ---

export async function savePreferences(_: string, form: FormData): Promise<string> {
  const user = await requireUser();
  const skip = form.get("skip") === "1";
  const saved = await writePreferences(user.id, {
    topics: skip ? [] : form.getAll("topics").map(String),
    topicsConsent: form.get("topicsConsent") === "on",
    aiConsent: !skip && form.get("aiConsent") === "on",
    timeZone: String(form.get("timeZone") ?? ""),
  });
  if (!saved) return "Para guardar tus temas necesitamos que marques el permiso. También puedes seguir sin elegir ninguno.";
  if (form.get("from") === "cuenta") {
    revalidatePath("/cuenta");
    return "ok";
  }
  redirect("/hoy");
}

// --- Lectura ---

export async function markRead(id: string) {
  const { profile: p } = await requireMember();
  await markReadingDone(p, id);
  revalidatePath("/hoy");
}

export async function readAnother(form: FormData) {
  const { profile: p, premium } = await requireMember();
  await addExtra(p, premium, String(form.get("topic")));
  revalidatePath("/hoy");
}

export async function saveFavorite(ref: string, saved: boolean) {
  const { user } = await requireMember();
  await setFavorite(user.id, ref, saved === true);
  revalidatePath("/", "layout");
}

export async function savePlanDay(planId: string, day: number, done: boolean) {
  const { user, premium } = await requireMember();
  await setPlanDay(user.id, premium, planId, day, done === true);
  revalidatePath("/planes", "layout");
}

// --- Suscripción ---

export async function startCheckout(form: FormData) {
  const { user, premium } = await requireMember();
  const interval = Interval.parse(form.get("interval"));
  if (premium) redirect("/suscripcion");
  if (billing.billingMode() === "off") redirect("/suscripcion");
  if (billing.billingMode() === "demo") redirect(`/suscripcion/demo?plan=${interval}`);
  redirect(await billing.createStripeCheckout(user, interval));
}

export async function confirmDemo(form: FormData) {
  const { user, premium } = await requireMember();
  const interval = Interval.parse(form.get("interval"));
  if (billing.billingMode() === "demo" && !premium) await billing.startDemoSubscription(user.id, interval);
  redirect("/suscripcion");
}

export async function cancelSubscription() {
  const user = await requireUser();
  await billing.setCancelAtPeriodEnd(user.id, true);
  revalidatePath("/", "layout");
}

export async function resumeSubscription() {
  const user = await requireUser();
  if (billing.isPremium(await getSubscription(user.id))) await billing.setCancelAtPeriodEnd(user.id, false);
  revalidatePath("/", "layout");
}

// --- Recordatorios ---

const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;
const Device = z.object({
  // Solo servicios de avisos conocidos: el servidor hace peticiones a esta dirección.
  endpoint: z.url().max(2000).refine((value) => {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && PUSH_HOSTS.test(url.hostname);
  }),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
});

export async function enableReminder(input: { hour: number; timeZone: string; device: unknown }) {
  const { user } = await requireMember();
  const hour = z.number().int().min(0).max(23).safeParse(input?.hour);
  const device = Device.safeParse(input?.device);
  if (!hour.success || !device.success || !isTimeZone(input.timeZone)) return false;
  const values = { userId: user.id, p256dh: device.data.keys.p256dh, auth: device.data.keys.auth };
  await getDb().insert(pushSubscription).values({ endpoint: device.data.endpoint, ...values })
    .onConflictDoUpdate({ target: pushSubscription.endpoint, set: values });
  await getDb().update(profile).set({ reminderHour: hour.data, timeZone: input.timeZone }).where(eq(profile.userId, user.id));
  revalidatePath("/cuenta");
  return true;
}

export async function disableReminder() {
  const { user } = await requireMember();
  await getDb().delete(pushSubscription).where(eq(pushSubscription.userId, user.id));
  await getDb().update(profile).set({ reminderHour: null }).where(eq(profile.userId, user.id));
  revalidatePath("/cuenta");
}

export async function testReminder() {
  const { user } = await requireMember();
  return (await sendTestReminder(user.id)) > 0;
}
