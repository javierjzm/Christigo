import { planById, STORY_PARTS } from "@/data/plans";
import type { Answers } from "@/data/quiz";
import { topicById } from "@/data/topics";
import { TOPIC_ART, type ArtId } from "./art";
import { partsDone, profileById, PROFILES, stepByKey, stepsOf, topicStep, type Profile, type Step } from "./profiles";

export type Stage = { id: string; name: string; why: string; art: ArtId; steps: Step[] };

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
    why: from.every((t) => wanted.includes(t)) ? `Tres pasajes cortos, porque elegiste ${list(from.map((t) => topicById(t)!.name.toLowerCase()))}.` : "Tres pasajes cortos para cogerle el aire.",
    steps,
  };
}

/** El camino: los primeros pasos y las etapas que la persona ha ido eligiendo, en ese orden. */
export function buildRoute(answers: Answers, topics: string[], chosen: string[], begun: string[] = []): Stage[] {
  return [start(answers, topics, begun), ...chosen.flatMap((id): Stage[] => {
    const p = profileById(id);
    return p ? [{ id, name: p.name, why: p.about, art: p.art, steps: stepsOf(id) }] : [];
  })];
}

type Done = (key: string) => boolean;
export const isWhole = (stage: { steps: Step[] }, done: Done) => stage.steps.every((s) => done(s.key));

/** El primer paso sin hacer. */
export const nextStep = (stages: Stage[], done: Done) => stages.flatMap((s) => s.steps).find((s) => !done(s.key));

/** Dónde está un paso: "Etapa 2, paso 1 de 4". */
export function placeOf(stages: Stage[], key: string) {
  const at = stages.findIndex((s) => s.steps.some((step) => step.key === key));
  if (at < 0) return null;
  const stage = stages[at];
  const n = stage.steps.findIndex((s) => s.key === key) + 1;
  return { stage, step: stage.steps[n - 1], label: `Etapa ${at + 1}, paso ${n} de ${stage.steps.length}` };
}

/** Qué proponer primero según lo que más apetece leer. El resto va detrás. */
const ORDER: Record<NonNullable<Answers["interest"]>, string[]> = {
  historias: ["jonas", "jose", "historia-rut", "pedro", "parabolas"],
  jesus: ["monte", "pedro", "hijo", "parabolas"],
  sabiduria: ["monte", "salmos", "jose", "palabras"],
  poesia: ["salmos", "jeremias", "salmo8", "rut"],
  trasfondo: ["jose", "jeremias", "babel", "rut"],
};
/** Leen lo mismo: con uno en el camino no se propone el otro. */
const TWINS: Record<string, string> = { rut: "historia-rut", salmos: "salmo8", monte: "lirios", parabolas: "hijo" };
const twinOf = (id: string) => TWINS[id] ?? Object.keys(TWINS).find((k) => TWINS[k] === id);

/** Hasta tres etapas para elegir. */
export function propose(answers: Answers, topics: string[], chosen: string[], done: Done): Profile[] {
  const first = [...(topics.includes("familia") ? ["historia-rut"] : []), ...ORDER[answers.interest ?? "historias"]];
  const rank = (p: Profile) => (first.includes(p.id) ? first.indexOf(p.id) : first.length + (p.count === 1 ? 1 : 0));
  const left = PROFILES
    .filter((p) => !chosen.includes(p.id) && !chosen.includes(twinOf(p.id) ?? "") && partsDone(p, done).includes(false))
    .sort((a, b) => rank(a) - rank(b));
  return left.filter((p, i) => !left.slice(0, i).some((q) => twinOf(q.id) === p.id)).slice(0, 3);
}

/** Pasos leídos en el teléfono que faltan en la cuenta. Un tema solo cuenta si está en "topics", los que hay permiso para guardar. */
export function missingInAccount(parts: string[], saved: Record<string, number[]>, topics: string[]) {
  return parts.flatMap((key) => {
    const [, id, n] = /^([a-z0-9-]+)\/(\d{1,2})$/.exec(key) ?? [];
    if (!id || saved[id]?.includes(Number(n))) return [];
    return planById(id) || Object.hasOwn(STORY_PARTS, id) || topics.includes(id) ? [{ plan: id, day: Number(n) }] : [];
  });
}
