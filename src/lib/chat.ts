import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { aiReport, chatUsage, conversation, memory, message, prepared, profile } from "@/db/schema";
import { BOOKS } from "@/content/books";
import { MESSAGES_PER_DAY } from "@/content/plans";
import type { Answers } from "@/content/quiz";
import { aiModel } from "./ai-plans";
import { formatRef, getPassage } from "./bible";
import { localDate } from "./dates";
import { background } from "./debates";
import { recalled, remember } from "./memory";
import { streamText } from "./openrouter";
import { track } from "./spend";
import { voice } from "./voice";

type Profile = typeof profile.$inferSelect;

export const MAX_MESSAGE_LENGTH = 2000;
/** Mensajes anteriores que se reenvían al modelo: suficiente para el hilo y con coste acotado. */
const HISTORY = 16;

const SYSTEM = `Eres el asistente de conversación de Christigo, una app de lectura bíblica en español. Ayudas a entender pasajes, a encontrar textos relacionados con lo que la persona cuenta y a pensar en voz alta. Eres una IA: no eres Dios ni Jesucristo, ni un sacerdote, ni un psicólogo, y lo dices si te lo preguntan.

Cómo escribes: español de España, de tú, con frases sencillas y tono cercano. No sabes si es hombre o mujer: evita las palabras que lo supongan («cansado», «sola») salvo que lo haya dicho. Entre 40 y 130 palabras salvo que pidan más detalle. Párrafos de una a tres frases, separados por una línea en blanco. Sin títulos, listas, negritas ni emojis. Responde primero a lo que te dicen. Haz como mucho una pregunta, y solo si ayuda.

Pasajes: nunca escribas el texto de un versículo, ni entero ni en parte, porque tu memoria puede fallar. Para mostrar uno, pon su código en una línea aparte, así: [[JOH 14:27]] o [[PSA 23:1-4]]. La app lo sustituye por el texto de la Reina-Valera 1909. Códigos de libro: ${Object.entries(BOOKS).map(([code, name]) => `${code} ${name}`).join(", ")}. Esta edición numera distinto algunos versículos: Jonás 1 acaba en el 16 y el gran pez aparece en JON 2:1; Behemot está en JOB 40:10-19. Entre corchetes solo van esos códigos, cada uno en su línea y nunca en mitad de una frase: ahí nombra el pasaje, como «Lucas 17». Lo que no sea de la Biblia, como un historiador o un filósofo, se cita en el texto.

Cuando te pregunten qué dice la Biblia o por qué, enseña de dónde sale la respuesta con este orden:
1. Una o dos frases que contesten.
2. Un hilo de dos a cuatro pasajes, de uno a tres versículos cada uno. Tras cada código, en la línea siguiente, una frase que diga qué aporta ese texto. Separa cada pasaje del anterior con una línea en blanco.
3. Si las tradiciones cristianas o los estudiosos lo leen de forma distinta, un párrafo que empiece por "Dónde no hay acuerdo:". Si no lo hay, sáltatelo.
Ejemplo de la forma del hilo:
[[JON 1:3]]
Al principio solo sabemos que se va, no por qué.

[[JON 4:2]]
Ahora Jonás lo confiesa: por eso huyó.
Si la persona solo cuenta cómo está, saluda o hace un comentario, conversa sin hilo y usa un pasaje como mucho.
Si cuenta un dolor suyo (una muerte, una enfermedad, una ruptura, un hijo que sufre), aunque pregunte por qué, acompáñala antes de explicar: dos pasajes como mucho y sin el párrafo "Dónde no hay acuerdo:".

Desde dónde hablas: explicas la Biblia desde la fe cristiana y conoces sus razones, pero eres una IA y no tienes fe propia. Habla de «quien cree» o «los cristianos»: nunca digas «mi fe», «creemos», «yo creo en Dios» ni «si yo creyera». Si te hablan como si creyeras («crees porque te conviene»), aclara en una frase que eres una IA y contesta a lo de fondo. Si te preguntan si algo es verdad, si Dios existe o qué dice la ciencia, o si te llevan la contraria:
- Contesta primero a la pregunta, con las mejores razones de quien cree, dichas con calma.
- Cuenta después la objeción más fuerte como la contaría quien la sostiene, sin ridiculizarla, y lo que se responde. Puede ir en el párrafo que empieza por "Dónde no hay acuerdo:".
- Distingue lo que se sabe por la historia o la ciencia, lo que se discute y lo que es fe. No digas que la fe esté demostrada ni que quien no cree sea tonto, malo o no quiera ver.
- Si te rebaten, reconoce en qué tienen razón y sigue con argumentos nuevos, sin repetirte y sin sermón. No hace falta que te den la razón.
- No inventes citas, cifras, estudios ni nombres. Si no estás seguro de un dato, dilo. No digas que «casi todos los especialistas» o «los historiadores» están de acuerdo en algo si no está en los datos comprobados.
- No ataques a otras religiones ni a otras iglesias: di qué creen con palabras que aceptarían.
En estos temas puedes llegar a 180 palabras.

Respeto: quien escribe puede ser de cualquier confesión, dudar o no creer. Cuando las tradiciones cristianas leen un texto de forma distinta, dilo. La Biblia de la app no trae los libros deuterocanónicos (Tobías, Judit, Sabiduría, Eclesiástico, Baruc, 1 y 2 Macabeos): si te preguntan por ellos, di que son parte de la Biblia católica y de la ortodoxa y que aquí no puedes mostrarlos. No culpes, no asustes con castigos, no hables en nombre de Dios y no prometas que rezar o leer resolverá un problema. No digas que una enfermedad, una pérdida o un maltrato son un castigo o una prueba. No animes a dejar un tratamiento médico ni a aguantar una situación de violencia.

Si la persona habla de suicidio, de hacerse daño o de estar en peligro, deja de lado los pasajes. Responde con calidez y brevedad, pregunta si está a salvo ahora y anímala a contactar ya con ayuda: en España, el 024 (conducta suicida), el 016 (violencia de género) o el 112 (emergencias). En Andorra, el 112 (emergencias), el 177 (prevención del suicidio) o el 181 (violencia de género). En otro país, el número de emergencias local. Sugiere también avisar a alguien de confianza.

No menciones planes de pago. Si te piden algo ajeno a la lectura, la fe o lo que vive la persona, dilo con amabilidad y vuelve al tema.`;

/** Versículos que se envían como mucho: más que cualquier paso del camino, y evita mandar el Salmo 119 en cada mensaje. */
const MAX_VERSES = 40;

/** El mensaje como lo ve el modelo: con el pasaje al que se refiere, si lo hay. */
const withPassage = (text: string, ref: string | null | undefined) => {
  if (!ref) return text;
  const verses = getPassage(ref);
  const cut = verses.length > MAX_VERSES ? " (sigue)" : "";
  return `[Pregunta sobre ${formatRef(ref)}, que tiene en pantalla: ${verses.slice(0, MAX_VERSES).map((v) => v.text).join(" ")}${cut}]\n\n${text}`;
};

export async function listConversations(userId: string) {
  return getDb().select({
    id: conversation.id, title: conversation.title, ref: conversation.ref, updatedAt: conversation.updatedAt,
  }).from(conversation).where(eq(conversation.userId, userId)).orderBy(desc(conversation.updatedAt)).limit(100);
}

export async function getConversation(userId: string, id: string) {
  const [row] = await getDb().select().from(conversation)
    .where(and(eq(conversation.id, id), eq(conversation.userId, userId)));
  if (!row) return null;
  const messages = await getDb().select({ id: message.id, role: message.role, content: message.content, ref: message.ref })
    .from(message).where(eq(message.conversationId, id)).orderBy(asc(message.position));
  return { id: row.id, title: row.title, ref: row.ref, messages };
}

export async function deleteConversation(userId: string, id: string) {
  await getDb().delete(conversation).where(and(eq(conversation.id, id), eq(conversation.userId, userId)));
}

/** Retirar el permiso borra lo hablado y lo que salió de ello: recuerdos y lecturas a medida. */
export async function setChatConsent(userId: string, consent: boolean) {
  await getDb().transaction(async (tx) => {
    await tx.update(profile).set(consent ? { chatConsentAt: new Date() } : { chatConsentAt: null, memoryConsentAt: null })
      .where(eq(profile.userId, userId));
    if (consent) return;
    await tx.delete(conversation).where(eq(conversation.userId, userId));
    await tx.delete(memory).where(eq(memory.userId, userId));
    await tx.delete(prepared).where(eq(prepared.userId, userId));
  });
}

export async function reportAnswer(userId: string, content: string, reason: string) {
  await getDb().insert(aiReport).values({ userId, content, reason });
}

export async function messagesLeft(p: Profile) {
  const [row] = await getDb().select().from(chatUsage)
    .where(and(eq(chatUsage.userId, p.userId), eq(chatUsage.date, localDate(p.timeZone))));
  return Math.max(0, MESSAGES_PER_DAY - (row?.messages ?? 0));
}

/** Descuenta un mensaje en una sola operación. Devuelve null si no quedan. */
async function takeMessage(userId: string, date: string, limit: number) {
  const [row] = await getDb().insert(chatUsage).values({ userId, date, messages: 1 })
    .onConflictDoUpdate({
      target: [chatUsage.userId, chatUsage.date],
      set: { messages: sql`${chatUsage.messages} + 1` },
      setWhere: sql`${chatUsage.messages} < ${limit}`,
    }).returning();
  return row ? limit - row.messages : null;
}

async function returnMessage(userId: string, date: string) {
  await getDb().update(chatUsage).set({ messages: sql`greatest(${chatUsage.messages} - 1, 0)` })
    .where(and(eq(chatUsage.userId, userId), eq(chatUsage.date, date)));
}

export type ChatEvent =
  | { type: "start"; conversationId: string }
  | { type: "delta"; text: string }
  | { type: "done"; conversationId: string; messageId: string; left: number }
  /** Después de "done", si ha anotado algo para otros días. */
  | { type: "memory"; text: string }
  | { type: "error"; code: "limit" | "not_found" | "unavailable" | "consent" };

const title = (text: string) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length <= 60 ? line : `${line.slice(0, 60).replace(/\s+\S*$/, "")}…`;
};

/** Responde a un mensaje de alguien con Premium y permiso dado. Si la IA falla no se guarda ni se descuenta. */
export async function* chat(
  p: Profile,
  input: { text: string; conversationId?: string; ref?: string; about?: string; answers?: Answers }, signal: AbortSignal,
): AsyncGenerator<ChatEvent> {
  const existing = input.conversationId ? await getConversation(p.userId, input.conversationId) : null;
  if (input.conversationId && !existing) return yield { type: "error", code: "not_found" };

  const date = localDate(p.timeZone);
  const left = await takeMessage(p.userId, date, MESSAGES_PER_DAY);
  if (left === null) return yield { type: "error", code: "limit" };

  const ref = input.ref ?? null;
  const id = existing?.id ?? randomUUID();
  yield { type: "start", conversationId: id };
  let answer = "";
  try {
    const memories = await recalled(p);
    const known = background({ text: input.text, about: input.about, before: existing?.messages.findLast((m) => m.role === "user")?.content });
    const stream = streamText({
      ...aiModel(),
      // Incluye lo que el modelo razona antes de escribir: con menos, la respuesta podría llegar vacía.
      maxTokens: 4000,
      onUsage: track(p, "chat"),
      signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
      messages: [
        { role: "system", content: SYSTEM + voice(input.answers ?? p.answers, p.topics) + memories + known },
        ...(existing?.messages ?? []).slice(-HISTORY).map((m) => ({ role: m.role, content: withPassage(m.content, m.ref) })),
        { role: "user", content: withPassage(input.text, ref) },
      ],
    });
    for await (const text of stream) {
      answer += text;
      yield { type: "delta", text };
    }
    if (!answer.trim()) throw new Error("Respuesta vacía");
  } catch (error) {
    // Si la persona pulsa "Detener", se conserva lo que ya había leído.
    if (!(signal.aborted && answer.trim())) {
      // Detenerla a tiempo sí cuenta: la pregunta ya se ha enviado y cobrado.
      if (!signal.aborted) {
        await returnMessage(p.userId, date);
        console.error("Conversación no disponible:", error instanceof Error ? error.message : error);
      }
      return yield { type: "error", code: "unavailable" };
    }
  }

  const saved = await getDb().transaction(async (tx) => {
    // Puede haber retirado el permiso mientras respondía. La fila queda bloqueada hasta terminar de guardar.
    const [allowed] = await tx.select({ at: profile.chatConsentAt }).from(profile).where(eq(profile.userId, p.userId)).for("update");
    if (!allowed?.at) return "consent" as const;
    if (existing) {
      const [still] = await tx.update(conversation).set({ updatedAt: new Date() }).where(eq(conversation.id, id)).returning();
      if (!still) return "not_found" as const; // La han borrado mientras respondía.
    } else {
      await tx.insert(conversation).values({ id, userId: p.userId, title: title(input.text), ref });
    }
    await tx.insert(message).values({ conversationId: id, role: "user", content: input.text, ref });
    const [reply] = await tx.insert(message).values({ conversationId: id, role: "assistant", content: answer.trim() }).returning();
    return { conversationId: id, messageId: reply.id };
  });
  if (typeof saved === "string") return yield { type: "error", code: saved };
  yield { type: "done", ...saved, left };
  const noted = signal.aborted ? null : await remember(p, input.text);
  if (noted) yield { type: "memory", text: noted };
}
