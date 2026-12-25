import { z } from "zod";
import { achievements } from "@/lib/achievements";
import { ApiError, apiFailure, apiMember, apiUser, requireToken } from "@/lib/api";
import * as apple from "@/lib/apple";
import { getAuth } from "@/lib/auth";
import { appBillingMode, isPremium, setCancelAtPeriodEnd, startDemoSubscription } from "@/lib/billing";
import * as chat from "@/lib/chat";
import { localDate } from "@/lib/dates";
import { exportData } from "@/lib/export";
import * as guest from "@/lib/guest";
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
const Plan = z.object({ interval: z.enum(["month", "year"]) });

/** Rutas que se pueden usar sin cuenta: saber cómo se paga, y comprar. */
const OPEN = ["GET store", "POST subscription/apple", "POST subscription/demo"];
/** La persona, si manda su token. Sin él no se miran las cookies: quien compra sin cuenta no es quien entró en la web. */
const maybeUser = (request: Request) => (request.headers.get("authorization") ? apiUser(request) : null);

async function guestOnly(request: Request) {
  const { user } = await apiUser(request);
  if (!guest.isGuest(user)) throw new ApiError(409, "not_guest");
  return user;
}

const routes: Record<string, Handler> = {
  "GET me": async (request) => {
    const { user, profile, ...found } = await apiUser(request);
    const subscription = await apple.renewIfDue(found.subscription);
    const premium = isPremium(subscription);
    const unnamed = guest.isGuest(user);
    return {
      name: user.name,
      email: unnamed ? "" : user.email,
      /** Compró sin crear cuenta: no tiene correo ni contraseña. */
      guest: unnamed,
      /** Falta confirmar la dirección y hay correo configurado para hacerlo. */
      confirmEmail: Boolean(process.env.SMTP_URL) && !user.emailVerified && !unnamed,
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
        next: subscription.nextInterval,
      },
      ai: aiAvailable(),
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

  "GET store": async () => ({ mode: appBillingMode() }),
  /** Compra hecha en la App Store. Sin cuenta se crea una sin correo, y se devuelve su token. */
  "POST subscription/apple": async (request) => {
    if (appBillingMode() !== "apple") throw new ApiError(503, "unavailable");
    const { purchase: signed, asked } = z.object({ purchase: z.string().max(20_000), asked: z.boolean() }).parse(await request.json());
    const [who, purchase] = await Promise.all([maybeUser(request), apple.readPurchase(signed)]);
    if (!purchase) throw new ApiError(400, "invalid");
    let token: string | undefined;
    const result = await apple.claimPurchase(purchase, who?.user.id ?? null, asked, async () => {
      const created = await guest.createGuest();
      token = created.token;
      return created.id;
    });
    return { result, token };
  },
  /** Al volver de los ajustes de Apple: puede haber cancelado o cambiado de plan. */
  "POST subscription/refresh": async (request) => {
    const { subscription } = await apiUser(request);
    if (subscription) await apple.refreshSubscription(subscription);
  },
  "POST subscription/demo": async (request) => {
    const { interval } = Plan.parse(await request.json());
    if (appBillingMode() !== "demo") throw new ApiError(403, "unavailable");
    const who = await maybeUser(request);
    const created = who ? null : await guest.createGuest();
    if (!who?.premium || who.subscription?.interval !== interval) await startDemoSubscription(who?.user.id ?? created!.id, interval);
    return { result: "ready", token: created?.token };
  },
  "POST subscription/cancel": async (request) => {
    const { user, subscription } = await apiMember(request);
    if (subscription?.provider === "apple") throw new ApiError(409, "apple");
    await setCancelAtPeriodEnd(user.id, true);
  },
  "POST subscription/resume": async (request) => {
    const { user, premium, subscription } = await apiMember(request);
    if (subscription?.provider === "apple") throw new ApiError(409, "apple");
    if (!premium) throw new ApiError(409, "expired");
    await setCancelAtPeriodEnd(user.id, false);
  },
  "PUT guest": async (request) => {
    const user = await guestOnly(request);
    const input = z.object({ name: z.string().trim().min(1).max(60), email: z.email().max(254), password: z.string().min(8).max(128) }).parse(await request.json());
    if (guest.isGuest(input)) throw new ApiError(400, "invalid");
    if (!(await guest.nameGuest(user.id, input))) throw new ApiError(409, "USER_ALREADY_EXISTS");
  },
  "DELETE guest": async (request) => { await guest.deleteGuest((await guestOnly(request)).id); },
  /** Quien compró sin cuenta entra en la suya: se lleva a ella lo que hizo. "token" es el de antes de entrar. */
  "POST guest/join": async (request) => {
    const { user } = await apiUser(request);
    const { token } = z.object({ token: z.string() }).parse(await request.json());
    const before = await getAuth().api.getSession({ headers: new Headers({ Authorization: `Bearer ${token}` }) });
    if (!before || !guest.isGuest(before.user)) throw new ApiError(409, "not_guest");
    if (before.user.id !== user.id) await guest.joinGuest(user.id, before.user.id);
  },
  "GET export": async (request) => exportData((await apiUser(request)).user),
};

async function handle(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const { path } = await params;
    const name = `${request.method} ${path.join("/")}`;
    if (!OPEN.includes(name)) requireToken(request);
    const exact = routes[name];
    const withId = path.length === 2 ? routes[`${request.method} ${path[0]}/:id`] : undefined;
    const handler = exact ?? withId;
    if (!handler) throw new ApiError(404, "not_found");
    return Response.json((await handler(request, path[1])) ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiFailure(error);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
