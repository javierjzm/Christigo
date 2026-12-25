import { JOURNEY } from "@/data/journey";
import { topicById } from "@/data/topics";

/** Una lectura con sus textos. Su clave, "jonas/1" o "calma/2", es como se anota al terminarla. */
export type Day = {
  key: string; title: string;
  /** Pasaje como código, "JON 1:1-16". */
  ref: string;
  /** Sitúa la lectura. */
  note: string;
  /** Titular y texto de la explicación. */
  why?: string; meaning?: string;
  /** Para llevarse al terminar. */
  question: string;
};

const DAYS = new Map(JOURNEY.flatMap((p) => p.stages).flatMap((s) => s.days).map(({ setting, ...day }): [string, Day] => [day.key, { ...day, note: setting }]));

/** El día de una clave: del viaje, o el pasaje de un tema. */
export function dayOf(key: string): Day | undefined {
  const known = DAYS.get(key);
  if (known) return known;
  const [id, n] = key.split("/");
  const topic = topicById(id);
  const passage = topic?.passages[Number(n) - 1];
  return topic && passage && { ...passage, key: `${id}/${Number(n)}`, title: passage.title ?? topic.name, question: topic.questions[(Number(n) - 1) % topic.questions.length] };
}
