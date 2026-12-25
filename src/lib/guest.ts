import { randomBytes, randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { conversation, favorite, memory, planProgress, prepared, profile, subscription, user } from "@/db/schema";
import { getAuth } from "./auth";
import { isPremium } from "./billing";
import { isGuest, GUEST_DOMAIN } from "./guest-email";

// Quien compra sin crear cuenta tiene una sin correo ni contraseña conocida. Solo entra su teléfono, con su token.

export async function createGuest() {
  const { headers, response } = await getAuth().api.signUpEmail({
    body: { name: "", email: `${randomUUID()}@${GUEST_DOMAIN}`, password: randomBytes(32).toString("base64url") },
    returnHeaders: true,
  });
  const token = headers.get("set-auth-token");
  if (!token) throw new Error("La cuenta sin correo no tiene sesión");
  return { id: response.user.id, token };
}

/** Le pone nombre, correo y contraseña: la misma cuenta, con todo lo que tenía. Falso si el correo ya se usa. */
export async function nameGuest(id: string, input: { name: string; email: string; password: string }) {
  const context = await getAuth().$context;
  const email = input.email.toLowerCase();
  if (await context.internalAdapter.findUserByEmail(email)) return false;
  await context.internalAdapter.updatePassword(id, await context.password.hash(input.password));
  await context.internalAdapter.updateUser(id, { name: input.name, email, emailVerified: false });
  if (process.env.SMTP_URL) await getAuth().api.sendVerificationEmail({ body: { email } });
  return true;
}

export const deleteGuest = (id: string) => getDb().delete(user).where(eq(user.id, id));

/** Pasa a una cuenta con correo lo que se hizo sin ella, y borra la otra. */
export async function joinGuest(userId: string, guestId: string) {
  await getDb().transaction(async (tx) => {
    const find = async (id: string) => (await tx.select().from(profile).where(eq(profile.userId, id)))[0];
    const [mine, theirs] = [await find(userId), await find(guestId)];
    const memories = !mine || !mine.memoryConsentAt;
    if (!mine) await tx.update(profile).set({ userId }).where(eq(profile.userId, guestId));
    else if (theirs) {
      // El permiso lo dio la misma persona, en este teléfono, para estas mismas conversaciones.
      await tx.update(profile).set({
        chatConsentAt: mine.chatConsentAt ?? theirs.chatConsentAt, memoryConsentAt: mine.memoryConsentAt ?? theirs.memoryConsentAt,
      }).where(eq(profile.userId, userId));
    }
    await tx.update(conversation).set({ userId }).where(eq(conversation.userId, guestId));
    await tx.update(prepared).set({ userId }).where(eq(prepared.userId, guestId));
    // Si la cuenta ya recordaba cosas, se quedan las suyas: hay un máximo.
    if (memories) await tx.update(memory).set({ userId }).where(eq(memory.userId, guestId));
    await tx.execute(sql`insert into ${favorite} (user_id, ref, created_at) select ${userId}, ref, created_at from ${favorite} where user_id = ${guestId} on conflict do nothing`);
    await tx.execute(sql`insert into ${planProgress} (user_id, plan_id, day, completed_at) select ${userId}, plan_id, day, completed_at from ${planProgress} where user_id = ${guestId} on conflict do nothing`);
    const plan = async (id: string) => (await tx.select().from(subscription).where(eq(subscription.userId, id)))[0] ?? null;
    if (await plan(guestId) && !isPremium(await plan(userId))) {
      await tx.delete(subscription).where(eq(subscription.userId, userId));
      await tx.update(subscription).set({ userId }).where(eq(subscription.userId, guestId));
    }
    await tx.delete(user).where(eq(user.id, guestId));
  });
}

export { isGuest };
