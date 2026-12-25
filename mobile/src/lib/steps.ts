import { topicById } from "@/data/topics";
import { artOf, artOfTopic, type ArtId } from "./art";
import { formatRef, getPassage } from "./bible";
import { dayOf, type Day } from "./days";
import { SHOTS } from "./shots";
import { readingTime } from "./story";

/** Un día con su cuadro, listo para enseñarlo. */
export type Step = Day & { art: ArtId };

const cache = new Map<string, Step>();
/** El día de una clave como "jonas/1" o "calma/2". */
export function stepByKey(key: string): Step | undefined {
  const known = cache.get(key);
  if (known) return known;
  const day = dayOf(key);
  if (!day) return undefined;
  const [id, n] = key.split("/");
  const step = { ...day, art: topicById(id) ? artOfTopic(id, Number(n) - 1, day.ref) : SHOTS[key]?.[0][0] ?? artOf(day.ref) };
  cache.set(key, step);
  return step;
}

const minutes = new Map<string, number>();
/** Minutos de lectura de un pasaje. Obliga a cargar su libro: se calcula solo para lo que se enseña. */
export function minutesOf({ ref }: Pick<Step, "ref">) {
  const known = minutes.get(ref);
  if (known) return known;
  const n = Math.max(1, Math.round(getPassage(ref).reduce((sum, v) => sum + readingTime(v.text), 0) / 60_000));
  minutes.set(ref, n);
  return n;
}

/** "Jonás 1:1-16, 3 min" */
export const stepDetail = (step: Step) => `${formatRef(step.ref)}, ${minutesOf(step)}\u00a0min`;
