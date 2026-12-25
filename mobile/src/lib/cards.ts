import { TALKS } from "@/data/talks";
import { createStore, useStore } from "./local";
import type { Step } from "./profiles";

/** Las tarjetas de un día: versículo, situación, lectura, explicación, charla y cierre. "invite" ocupa el lugar de lo que es de Premium. */
export type Card = "verse" | "setting" | "reading" | "meaning" | "invite" | "talk" | "close";

/** Qué tarjetas tiene un día. Una sin contenido no sale. */
export function cardsOf(step: Step, verse: boolean, premium: boolean): Card[] {
  const explained = Boolean(TALKS[step.key]?.length);
  return [
    ...(verse ? ["verse" as const] : []),
    ...(step.note ? ["setting" as const] : []),
    "reading",
    ...(premium ? [...(explained ? ["meaning" as const] : []), "talk" as const] : explained ? ["invite" as const] : []),
    "close",
  ];
}

/** Minutos del día entero: la lectura y lo que la acompaña. */
export const dayMinutes = (step: Step, premium: boolean) => step.minutes + (premium ? 3 : 1);

/** Dónde se dejó la lectura a medias. "verse" es la clave del versículo que la abría; "at", el pasaje de la página. */
export type Place = { key: string; verse: string | null; card: Card; at: string; part: number; of: number };
const place = createStore<Place | null>("verso.tarjeta", null);
export const usePlace = () => useStore(place);
export const readPlace = place.get;
export const savePlace = place.set;
