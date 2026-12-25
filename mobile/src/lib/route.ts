import { planById, STORY_PARTS } from "@/data/plans";
import type { Answers } from "@/data/quiz";
import { topicById } from "@/data/topics";
import { TOPIC_ART, type ArtId } from "./art";
import { profileById, stepByKey, stepsOf, topicStep, type Step } from "./profiles";

export type Stage = { id: string; name: string; why: string; art: ArtId; steps: Step[] };
/** Parte del viaje, con sus etapas en el orden de la Biblia. */
export type Part = { id: string; name: string; about: string; stages: Stage[] };

const PARTS: { id: string; name: string; about: string; stages: string[] }[] = [
  { id: "comienzos", name: "Los comienzos", about: "La torre de Babel y la historia de José, vendido por sus hermanos.", stages: ["babel", "jose"] },
  { id: "reyes", name: "Reyes y profetas", about: "Rut, Jeremías, Daniel y Jonás: gente corriente en tiempos difíciles.", stages: ["historia-rut", "jeremias", "daniel", "jonas"] },
  { id: "poemas", name: "Poemas y consejos", about: "Los salmos más leídos y consejos sobre cómo hablarnos.", stages: ["salmos", "palabras"] },
  { id: "jesus", name: "Jesús", about: "El Sermón del monte y las historias que contaba.", stages: ["monte", "parabolas"] },
  { id: "primeros", name: "Los primeros", about: "Pedro, de pescador a uno de los primeros cristianos.", stages: ["pedro"] },
];

/** Por qué parte se empieza según lo que más apetece leer. */
const FIRST: Record<NonNullable<Answers["interest"]>, string> = {
  historias: "comienzos", jesus: "jesus", sabiduria: "poemas", poesia: "poemas", trasfondo: "reyes",
};

/** Lecturas que repiten otra del viaje. Haber hecho estas cuenta como haber hecho aquella. */
const SAME: Record<string, string[]> = {
  "salmos/2": ["salmo8/1"], "monte/5": ["lirios/1"], "parabolas/3": ["hijo/1"],
  "historia-rut/1": ["rut/1", "rut/2"], "historia-rut/2": ["rut/3", "rut/4"], "historia-rut/3": ["rut/5"], "historia-rut/4": ["rut/6", "rut/7"],
};
/** Etapas que ya no están en el viaje y la que ocupa su lugar. */
const MOVED: Record<string, string> = { rut: "historia-rut", salmo8: "salmos", lirios: "monte", hijo: "parabolas" };

type Done = (key: string) => boolean;
/** Cuenta también lo leído en etapas que repetían lo mismo. */
export const withSame = (done: Done): Done => (key) => done(key) || (SAME[key]?.every(done) ?? false);

const list = (names: string[]) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} y ${names.at(-1)}`;

/** Sin temas elegidos, el que mejor encaja con lo que ha contado. */
const topicFor = (a: Answers) => (a.mood === "duras" || a.motive === "momento" ? "consuelo" : a.mood === "cambio" ? "decisiones" : "calma");

/** Primera etapa: tres pasajes cortos de los temas elegidos. Si ya se empezó con otros ("begun"), siguen siendo esos. */
function start(answers: Answers, topics: string[], begun: string[]): Stage {
  const wanted = topics.filter((t) => topicById(t));
  const ids = wanted.length ? wanted : [topicFor(answers)];
  const kept = begun.flatMap((key) => stepByKey(key) ?? []);
  const steps = kept.length === 3 ? kept : [0, 1, 2].flatMap((i) => topicStep(ids[i % ids.length], Math.floor(i / ids.length)) ?? []);
  const from = [...new Set(steps.map((s) => s.key.split("/")[0]))];
  return {
    id: "inicio", name: "Primeros pasos", art: TOPIC_ART[from[0]],
    why: from.every((t) => wanted.includes(t)) ? `Tres pasajes cortos, porque elegiste ${list(from.map((t) => topicById(t)!.name.toLowerCase()))}.` : "Tres pasajes cortos para empezar.",
    steps,
  };
}

const stageOf = (id: string): Stage => {
  const p = profileById(id)!;
  return { id, name: p.name, why: p.about, art: p.art, steps: stepsOf(id) };
};

/** El viaje entero, en el orden en que se enseña. */
export function buildJourney(answers: Answers, topics: string[], begun: string[] = []): Part[] {
  const first = start(answers, topics, begun);
  return [
    { id: "inicio", name: "Para empezar", about: first.why, stages: [first] },
    ...PARTS.map((part) => ({ ...part, stages: part.stages.map(stageOf) })),
  ];
}

/**
 * En qué orden se hacen las etapas: las que la persona ha pedido, los primeros pasos y las demás. Con
 * Premium se empieza por la parte que más le apetece; sin él, por el orden de la Biblia.
 */
export function inOrder(parts: Part[], chosen: string[], interest?: Answers["interest"]): Stage[] {
  const [intro, ...rest] = parts;
  const stages = [...intro.stages, ...[...rest].sort((a, b) => Number(b.id === FIRST[interest!]) - Number(a.id === FIRST[interest!])).flatMap((p) => p.stages)];
  const wanted = chosen.flatMap((id) => stages.find((s) => s.id === (MOVED[id] ?? id)) ?? []);
  return [...new Set([...wanted, ...stages])];
}

export const isWhole = (stage: { steps: Step[] }, done: Done) => stage.steps.every((s) => done(s.key));

/** Lo que falta, en orden. La primera es la que toca. */
export const pending = (stages: Stage[], done: Done) => stages.flatMap((s) => s.steps).filter((s) => !done(s.key));

/** En qué parte y etapa está una lectura. */
export function placeOf(parts: Part[], key: string) {
  for (const part of parts) for (const stage of part.stages) if (stage.steps.some((s) => s.key === key)) return { part, stage };
  return null;
}

/** Lecturas hechas en el teléfono que faltan en la cuenta. Un tema solo cuenta si está en "topics", los que hay permiso para guardar. */
export function missingInAccount(parts: string[], saved: Record<string, number[]>, topics: string[]) {
  return parts.flatMap((key) => {
    const [, id, n] = /^([a-z0-9-]+)\/(\d{1,2})$/.exec(key) ?? [];
    if (!id || saved[id]?.includes(Number(n))) return [];
    return planById(id) || Object.hasOwn(STORY_PARTS, id) || topics.includes(id) ? [{ plan: id, day: Number(n) }] : [];
  });
}
