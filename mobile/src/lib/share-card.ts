import { router } from "expo-router";
import { debateById } from "@/data/debates";
import { questionById } from "@/data/questions";
import { TALKS } from "@/data/talks";
import { stepByKey } from "./steps";
import type { Item } from "./talk";
import { parseThread } from "./thread";

/** Lo que sale en la imagen. "say" solo va si lo ha escrito Christigo: lo que dice la IA no se reparte sin revisar. */
export type ShareCard = { question: string; mine: boolean; say?: string; ref: string };

/** Lo que se puede compartir de una pregunta y su respuesta, o null si no se apoya en ningún pasaje. */
export function cardOf(items: Item[]): ShareCard | null {
  const asked = items.find((i) => i.kind === "me");
  const reply = items.find((i) => i.kind === "answer" || i.kind === "prepared" || i.kind === "step");
  if (!asked || !reply) return null;
  if (reply.kind === "prepared") {
    const written = debateById(reply.id) ?? questionById(reply.id);
    return written ? { question: written.text, mine: false, say: written.summary, ref: written.links[0].ref } : null;
  }
  if (reply.kind === "step") {
    const line = TALKS[reply.step]?.[reply.n];
    const step = stepByKey(reply.step);
    return line && step ? { question: line.q, mine: false, say: line.a, ref: step.ref } : null;
  }
  const link = reply.kind === "answer" ? parseThread(reply.content).flatMap((b) => (b.type === "thread" ? b.links : []))[0] : undefined;
  return link ? { question: asked.text, mine: true, ref: link.ref } : null;
}

let current: ShareCard | null = null;
export const currentCard = () => current;
/** Abre la vista previa: nada sale del teléfono hasta que la persona lo envía. */
export function openShare(card: ShareCard) {
  current = card;
  router.push("/compartir");
}
