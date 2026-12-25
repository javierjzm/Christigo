import { PLANS } from "@/data/plans";
import { topicById } from "@/data/topics";
import { artOf, artOfChapter, artOfTopic, PLAN_ART, type ArtId } from "./art";
import { formatRef, getPassage, parseRef } from "./bible";
import { readingTime, SERIES, type StoryParams } from "./story";

export type Step = {
  /** Como se anota al terminarlo: "jonas/1". */
  key: string;
  title: string;
  /** Pasaje como código, "JON 1:1-16". */
  ref: string;
  minutes: number; art: ArtId; story: StoryParams;
  /** Contexto del pasaje. */
  note?: string;
  /** Para llevarse al terminar. */
  question?: string;
};
/** Personaje, libro o recorrido con sus partes: una etapa del viaje. */
export type Profile = { id: string; name: string; about: string; art: ArtId };

export const PROFILES: Profile[] = [
  ...SERIES.map((s): Profile => ({ id: s.id, name: s.name, about: s.about, art: s.art })),
  ...PLANS.map((p): Profile => ({ id: p.id, name: p.name, about: p.summary, art: PLAN_ART[p.id] ?? "mar" })),
];
export const profileById = (id: string) => PROFILES.find((p) => p.id === id);

const minutesOf = (ref: string) => Math.max(1, Math.round(getPassage(ref).reduce((n, v) => n + readingTime(v.text), 0) / 60_000));

const cache = new Map<string, Step[]>();
/** Partes de un perfil. Se preparan al pedirlas: calcular los minutos obliga a cargar el libro. */
export function stepsOf(id: string): Step[] {
  const known = cache.get(id);
  if (known) return known;
  const series = SERIES.find((s) => s.id === id);
  const plan = PLANS.find((p) => p.id === id);
  const steps: Step[] = series
    ? series.parts.map((part, i) => ({
        key: `${id}/${i + 1}`, title: part.title, ref: part.ref, minutes: minutesOf(part.ref), art: part.shots?.[0][0] ?? series.art,
        // El resumen sitúa la primera parte. Las siguientes ya vienen de la anterior.
        note: i === 0 ? series.about : undefined, story: { serie: id, parte: String(i + 1) },
      }))
    : (plan?.days ?? []).map((day, i) => ({
        key: `${id}/${i + 1}`, title: day.title, ref: day.ref, minutes: minutesOf(day.ref), art: artOf(day.ref),
        story: { plan: id, dia: String(i + 1) }, question: day.question,
      }));
  // Dos pasajes seguidos del mismo capítulo no llevan el mismo cuadro.
  if (plan) steps.forEach((step, i) => {
    const r = parseRef(step.ref)!;
    if (i && step.art === steps[i - 1].art) step.art = artOfChapter(r.book, r.chapter).find((a) => a !== step.art) ?? step.art;
  });
  cache.set(id, steps);
  return steps;
}

/** Pasaje de un tema como paso, desde 0. */
export function topicStep(id: string, index: number): Step | undefined {
  const topic = topicById(id);
  const passage = topic?.passages[index];
  if (!topic || !passage) return undefined;
  const { ref, title, note } = passage;
  return {
    key: `${id}/${index + 1}`, title: title ?? topic.name, ref, minutes: minutesOf(ref), art: artOfTopic(id, index, ref), note,
    question: topic.questions[index % topic.questions.length], story: { tema: id, n: String(index + 1) },
  };
}

/** El paso que corresponde a una clave como "jonas/1" o "calma/2". */
export function stepByKey(key: string): Step | undefined {
  const [id, n] = key.split("/");
  return topicById(id) ? topicStep(id, Number(n) - 1) : stepsOf(id)[Number(n) - 1];
}

/** "Jonás 1:1-16, 3 min" */
export const stepDetail = (step: Step) => `${formatRef(step.ref)}, ${step.minutes} min`;
