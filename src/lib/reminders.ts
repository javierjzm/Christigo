import { and, eq, isNotNull } from "drizzle-orm";
import { generateVAPIDKeys, sendNotification } from "web-push";
import { getDb } from "@/db";
import { profile, pushSubscription } from "@/db/schema";
import { localDate, localHour } from "./dates";
import { appUrl, localValue } from "./env";
import { findDaily } from "./readings";

export function vapidKeys(): { publicKey: string; privateKey: string } {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  }
  return JSON.parse(localValue("vapid.json", () => JSON.stringify(generateVAPIDKeys())));
}

type Schedule = Pick<typeof profile.$inferSelect, "reminderHour" | "lastReminderDate" | "timeZone">;

/** Como mucho un aviso al día y solo durante la hora elegida. */
export function reminderDue(p: Schedule, now = new Date()) {
  return p.reminderHour !== null
    && localHour(p.timeZone, now) === p.reminderHour
    && p.lastReminderDate !== localDate(p.timeZone, now);
}

async function sendTo(userId: string, message: { title: string; body: string; url: string }) {
  const keys = vapidKeys();
  const devices = await getDb().select().from(pushSubscription).where(eq(pushSubscription.userId, userId));
  let sent = 0;
  for (const d of devices) {
    try {
      await sendNotification(
        { endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } },
        JSON.stringify(message),
        {
          TTL: 3600,
          timeout: 10_000,
          vapidDetails: { subject: process.env.VAPID_SUBJECT || appUrl().replace(/^http:/, "https:"), ...keys },
        },
      );
      sent++;
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        await getDb().delete(pushSubscription).where(eq(pushSubscription.endpoint, d.endpoint));
      } else {
        console.error("No se pudo enviar un recordatorio", status ?? error);
      }
    }
  }
  return sent;
}

export const sendTestReminder = (userId: string) =>
  sendTo(userId, { title: "Christigo", body: "Los recordatorios funcionan en este dispositivo.", url: "/hoy" });

export async function runReminders(now = new Date()) {
  const db = getDb();
  const rows = await db.select().from(profile).where(isNotNull(profile.reminderHour));
  let sent = 0;
  for (const p of rows) {
    if (!reminderDue(p, now)) continue;
    const today = localDate(p.timeZone, now);
    // Se marca antes de enviar: mejor perder un aviso que repetirlo.
    await db.update(profile).set({ lastReminderDate: today }).where(and(eq(profile.userId, p.userId)));
    if ((await findDaily(p.userId, today))?.readAt) continue;
    sent += await sendTo(p.userId, {
      title: "Tu lectura de hoy",
      body: "Está lista para cuando tengas un momento.",
      url: "/hoy",
    });
  }
  return sent;
}
