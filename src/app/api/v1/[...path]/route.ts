import { z } from "zod";
import { achievements } from "@/lib/achievements";
import { ApiError, apiFailure, apiMember, apiUser, requireToken } from "@/lib/api";
import { billingMode, setCancelAtPeriodEnd, startDemoSubscription } from "@/lib/billing";
import * as chat from "@/lib/chat";
import { localDate } from "@/lib/dates";
import { exportData } from "@/lib/export";
import { MEMORY_LENGTH } from "@/content/plans";
import * as member from "@/lib/member";
import * as memory from "@/lib/memory";
import { aiAvailable } from "@/lib/openrouter";
import * as prepare from "@/lib/prepare";
import { addExtra, extrasLimit, followTopics, getDaily, getExtras, getReadDates, type Reading } from "@/lib/readings";
import { computeStreak } from "@/lib/streak";

type Handler = (request: Request, id: string) => Promise<unknown>;

const publicReading = ({ id, date, ref, topic, reflection, question, source, readAt }: Reading) =>
  ({ id, date, ref, topic, reflection, question, source, read: readAt !== null });

async function today(request: Request) {
  const { user, profile, premium } = await apiMember(request);
  const daily = await getDaily(profile, premium);
  const [dates, extras] = await Promise.all([getReadDates(user.id), getExtras(user.id, daily.date)]);
  return {
    reading: publicReading(daily),
    streak: computeStreak(dates, daily.date).count,
    extras: extras.map(publicReading),
    extrasLeft: Math.max(0, extrasLimit(premium) - extras.length),
  };
}

const Uuid = z.uuid();

const routes: Record<string, Handler> = {
  "GET me": async (request) => {
    const { user, profile, premium, subscription } = await apiUser(request);
    return {
      name: user.name,
      email: user.email,
      /** Falta confirmar la dirección y hay correo configurado para hacerlo. */
      confirmEmail: Boolean(process.env.SMTP_URL) && !user.emailVerified,
      profile: profile && {
        topics: profile.topics,
        answers: profile.answers,
        route: profile.route,
        aiConsent: profile.aiConsentAt !== null,
        chatConsent: profile.chatConsentAt !== null,
        memoryConsent: profile.memoryConsentAt !== null,
      },
      premium,
      subscription: subscription && {
        provider: subscription.provider,
        interval: subscription.interval,
        endsAt: subscription.currentPeriodEnd,
        cancelled: subscription.cancelAtPeriodEnd,
      },
      ai: aiAvailable(),
      demoBilling: billingMode() === "demo",
      messagesLeft: profile && premium ? await chat.messagesLeft(profile) : 0,
      preparationsLeft: profile && premium ? await prepare.preparationsLeft(profile) : 0,
    };
  },
  "PUT preferences": async (request) => {
    const { user } = await apiUser(request);
    const input = member.PreferencesInput.parse(await request.json());
    if (!(await member.writePreferences(user.id, input))) throw new ApiError(400, "consent");
    await followTopics(user.id);
  },

  "GET today": today,
  "POST today/read": async (request) => {
    const { profile } = await apiMember(request);
    await member.markReadingDone(profile, z.object({ id: Uuid }).parse(await request.json()).id);
    return today(request);
  },
  "POST today/extra": async (request) => {
    const { profile, premium } = await apiMember(request);
    const { topic } = z.object({ topic: z.string() }).parse(await request.json());
    if (!(await addExtra(profile, premium, topic))) throw new ApiError(409, "limit");
    return today(request);
  },

  "GET favorites": async (request) => member.listFavorites((await apiMember(request)).user.id),
  "PUT favorites": async (request) => {
    const { user } = await apiMember(request);
    const { ref, saved } = z.object({ ref: z.string(), saved: z.boolean() }).parse(await request.json());
    if (!(await member.setFavorite(user.id, ref, saved))) throw new ApiError(400, "invalid");
    return member.listFavorites(user.id);
  },

  "GET plans": async (request) => member.listPlanDays((await apiMember(request)).user.id),
  "PUT plans": async (request) => {
    const { user, premium } = await apiMember(request);
    const { plan, day, done } = z.object({ plan: z.string(), day: z.number().int(), done: z.boolean() }).parse(await request.json());
    if (!(await member.setPlanDay(user.id, premium, plan, day, done))) throw new ApiError(403, "premium");
    return member.listPlanDays(user.id);
  },

  "PUT route": async (request) => {
    const { user } = await apiMember(request);
    const { stages } = z.object({ stages: z.array(z.string()).max(60) }).parse(await request.json());
    return member.setRoute(user.id, stages);
  },

  "GET progress": async (request) => {
    const { user, profile } = await apiMember(request);
    const [dates, totals] = await Promise.all([getReadDates(user.id), member.progressTotals(user.id)]);
    const streak = computeStreak(dates, localDate(profile.timeZone));
    return { streak, achievements: achievements({ readings: streak.total, ...totals }) };
  },

  "GET conversations": async (request) => chat.listConversations((await apiMember(request)).user.id),
  "GET conversations/:id": async (request, id) => {
    const found = await chat.getConversation((await apiMember(request)).user.id, Uuid.parse(id));
    if (!found) throw new ApiError(404, "not_found");
    return found;
  },
  "DELETE conversations/:id": async (request, id) =>
    chat.deleteConversation((await apiMember(request)).user.id, Uuid.parse(id)),
  "PUT chat-consent": async (request) => {
    const { user } = await apiMember(request);
    await chat.setChatConsent(user.id, z.object({ consent: z.boolean() }).parse(await request.json()).consent);
  },

  "GET memories": async (request) => memory.listMemories((await apiMember(request)).user.id),
  "PUT memories/:id": async (request, id) => {
    const { user } = await apiMember(request);
    const { text } = z.object({ text: z.string().trim().min(3).max(MEMORY_LENGTH) }).parse(await request.json());
    const result = await memory.editMemory(user.id, Uuid.parse(id), text);
    if (result === "private") throw new ApiError(400, "private");
    if (result === "not_found") throw new ApiError(404, "not_found");
  },
  "DELETE memories/:id": async (request, id) => memory.deleteMemory((await apiMember(request)).user.id, Uuid.parse(id)),
  "PUT memory-consent": async (request) => {
    const { user } = await apiMember(request);
    const { consent } = z.object({ consent: z.boolean() }).parse(await request.json());
    if (!(await memory.setMemoryConsent(user.id, consent))) throw new ApiError(403, "consent");
  },

  "GET prepared": async (request) => prepare.listPrepared((await apiMember(request)).user.id),
  "POST prepared": async (request) => {
    const { profile, premium } = await apiMember(request);
    if (!premium) throw new ApiError(403, "premium");
    if (!profile.chatConsentAt) throw new ApiError(403, "consent");
    if (!aiAvailable()) throw new ApiError(503, "unavailable");
    const { text, days } = z.object({
      text: z.string().trim().min(10).max(1000),
      days: z.number().int().min(prepare.MIN_DAYS).max(prepare.MAX_DAYS),
    }).parse(await request.json());
    const result = await prepare.prepare(profile, text, days);
    if (result.type === "error") throw new ApiError({ limit: 409, unavailable: 503, consent: 403 }[result.code], result.code);
    return result;
  },
  "PUT prepared/:id": async (request, id) => {
    const { user } = await apiMember(request);
    const { day } = z.object({ day: z.number().int() }).parse(await request.json());
    if (!(await prepare.setPreparedDay(user.id, Uuid.parse(id), day))) throw new ApiError(404, "not_found");
  },
  "DELETE prepared/:id": async (request, id) => prepare.deletePrepared((await apiMember(request)).user.id, Uuid.parse(id)),

  "POST reports": async (request) => {
    const { user } = await apiMember(request);
    const { content, reason } = z.object({ content: z.string().min(1).max(8000), reason: z.string().min(1).max(200) }).parse(await request.json());
    await chat.reportAnswer(user.id, content, reason);
  },

  "POST subscription/demo": async (request) => {
    const { user, premium } = await apiMember(request);
    const { interval } = z.object({ interval: z.enum(["month", "year"]) }).parse(await request.json());
    if (billingMode() !== "demo") throw new ApiError(403, "unavailable");
    if (!premium) await startDemoSubscription(user.id, interval);
  },
  "POST subscription/cancel": async (request) => setCancelAtPeriodEnd((await apiMember(request)).user.id, true),
  "POST subscription/resume": async (request) => {
    const { user, premium } = await apiMember(request);
    if (!premium) throw new ApiError(409, "expired");
    await setCancelAtPeriodEnd(user.id, false);
  },
  "GET export": async (request) => exportData((await apiUser(request)).user),
};

async function handle(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    requireToken(request);
    const { path } = await params;
    const exact = routes[`${request.method} ${path.join("/")}`];
    const withId = path.length === 2 ? routes[`${request.method} ${path[0]}/:id`] : undefined;
    const handler = exact ?? withId;
    if (!handler) throw new ApiError(404, "not_found");
    return Response.json((await handler(request, path[1])) ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiFailure(error);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
