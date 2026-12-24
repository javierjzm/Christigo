import { cache } from "react";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { profile, subscription } from "@/db/schema";
import { getAuth } from "./auth";
import { isPremium } from "./billing";

export const getUser = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  return session?.user ?? null;
});

export const requireUser = cache(async () => {
  const user = await getUser();
  if (!user) redirect("/entrar");
  return user;
});

/** Usuario con perfil y suscripción. Sin perfil todavía, lleva a la bienvenida. */
export const requireMember = cache(async () => {
  const user = await requireUser();
  const [row] = await getDb().select().from(profile).where(eq(profile.userId, user.id));
  if (!row) redirect("/empezar");
  const sub = await getSubscription(user.id);
  return { user, profile: row, subscription: sub, premium: isPremium(sub) };
});

export const getSubscription = cache(async (userId: string) => {
  const [row] = await getDb().select().from(subscription).where(eq(subscription.userId, userId));
  return row ?? null;
});
