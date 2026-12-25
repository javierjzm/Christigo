import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { aiReport, aiSpend, conversation, favorite, memory, message, planProgress, prepared, profile, reading, subscription } from "@/db/schema";
import { isGuest } from "./guest-email";

/** Todos los datos de una persona, para que pueda llevárselos. */
export async function exportData(user: { id: string; name: string; email: string; createdAt: Date }) {
  const db = getDb();
  const [preferencias, lecturas, guardados, planes, suscripcion, conversaciones, mensajes, avisos, recuerdos, lecturasPreparadas, usoDeIa] = await Promise.all([
    db.select().from(profile).where(eq(profile.userId, user.id)),
    db.select().from(reading).where(eq(reading.userId, user.id)),
    db.select().from(favorite).where(eq(favorite.userId, user.id)),
    db.select().from(planProgress).where(eq(planProgress.userId, user.id)),
    db.select().from(subscription).where(eq(subscription.userId, user.id)),
    db.select().from(conversation).where(eq(conversation.userId, user.id)),
    db.select({ conversationId: message.conversationId, role: message.role, content: message.content, ref: message.ref, createdAt: message.createdAt })
      .from(message).innerJoin(conversation, eq(message.conversationId, conversation.id))
      .where(eq(conversation.userId, user.id)).orderBy(asc(message.position)),
    db.select().from(aiReport).where(eq(aiReport.userId, user.id)),
    db.select().from(memory).where(eq(memory.userId, user.id)),
    db.select().from(prepared).where(eq(prepared.userId, user.id)),
    db.select().from(aiSpend).where(eq(aiSpend.userId, user.id)),
  ]);
  return {
    cuenta: { nombre: user.name, correo: isGuest(user) ? null : user.email, creada: user.createdAt },
    preferencias, lecturas, guardados, planes, suscripcion,
    conversaciones: conversaciones.map((c) => ({ ...c, mensajes: mensajes.filter((m) => m.conversationId === c.id) })),
    avisos, recuerdos, lecturasPreparadas, usoDeIa,
  };
}
