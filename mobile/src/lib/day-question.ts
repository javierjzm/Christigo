import { TALKS } from "@/data/talks";
import type { Item } from "./talk";

/** La pregunta de hoy: la primera ya escrita sobre la lectura del día que aún no se ha hecho. */
export function dayQuestion(step: string | undefined, items: Item[]) {
  if (!step) return null;
  const asked = items.flatMap((i) => (i.kind === "step" && i.step === step ? i.n : []));
  const n = (TALKS[step] ?? []).findIndex((_, i) => !asked.includes(i));
  return n < 0 ? null : { step, n, text: TALKS[step][n].q };
}
