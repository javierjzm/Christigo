import { options, picked, type Answers, type Option, type QuizKey } from "@/data/quiz";
import { TOPICS, topicById } from "@/data/topics";
import type { ArtId } from "./art";

export type StepKey = QuizKey | "topics";
export type Step = {
  key: StepKey; part: 0 | 1 | 2; art: ArtId;
  title: string;
  /** Nombre en la lista de respuestas. */
  short: string;
  hint?: string;
  /** Lo que alguien escribe, cuando las opciones son respuestas de muestra. */
  message?: string;
  /** Aviso para quien no tiene Premium, cuando la pregunta va de algo de pago. */
  paid?: string;
  /** Cuántas se pueden elegir. */
  max?: number;
};

export const PARTS = ["Tú", "La Biblia y tú", "Cómo te hablo"];
export const STEPS: Step[] = [
  { key: "motive", part: 0, art: "babel", title: "¿Qué te trae por aquí?", short: "Qué te trae" },
  { key: "mood", part: 0, art: "tempestad", title: "¿Cómo están siendo estas semanas?", short: "Estas semanas" },
  { key: "topics", part: 0, art: "ola", title: "¿De qué quieres leer?", short: "Temas", hint: "Elige hasta tres", max: 3 },
  { key: "rhythm", part: 0, art: "trigal", title: "¿Cuándo te viene bien leer?", short: "Tu momento" },
  { key: "level", part: 1, art: "estrellas", title: "¿Cuánto conoces la Biblia?", short: "Cuánto la conoces" },
  { key: "interest", part: 1, art: "rut", title: "¿Qué te apetece más leer?", short: "Lo que más te apetece" },
  { key: "faith", part: 1, art: "caminante", title: "¿Cómo es tu relación con la fe?", short: "Tu relación con la fe" },
  { key: "tradition", part: 1, art: "isaias", title: "¿Vienes de alguna tradición?", short: "Tu tradición" },
  { key: "obstacle", part: 1, art: "jonas", title: "¿Qué te ha frenado otras veces?", short: "Lo que te frena" },
  { key: "style", part: 2, art: "mar", title: "¿Qué respuesta te sirve más?", short: "Tipo de respuesta", message: "¿Por qué huyó Jonás?" },
  { key: "tone", part: 2, art: "noemi", title: "¿Y con qué tono?", short: "Tono", message: "He discutido con mi hermana. No sé si llamarla." },
  { key: "length", part: 2, art: "lirios", title: "¿Cuánto quieres que me extienda?", short: "Extensión", paid: "Contesta la IA, que es de Premium. Al acabar ves los planes y decides." },
  { key: "correct", part: 2, art: "jeremias", title: "Si un texto no dice lo que creías…", short: "Si un texto no dice lo que creías" },
  { key: "dispute", part: 2, art: "espigas", title: "Si los cristianos no se ponen de acuerdo…", short: "Si no hay acuerdo" },
  { key: "hard", part: 2, art: "samaritano", title: "Si un día me cuentas algo duro…", short: "Si me cuentas algo duro" },
  { key: "avoid", part: 2, art: "daniel", title: "¿Qué prefieres no oír?", short: "Lo que evito", hint: "Elige las que quieras", max: 5 },
];
export const stepByKey = (key: string) => STEPS.find((s) => s.key === key);

/** Lo contestado hasta ahora. */
export type Given = { answers: Answers; topics: string[] };
export const NOTHING: Given = { answers: {}, topics: [] };

export const stepOptions = (step: Step): readonly Option[] => step.key === "topics" ? TOPICS.map((t) => ({ id: t.id, label: t.name, hint: t.hint })) : options(step.key);
export const chosenIn = (given: Given, key: StepKey) => key === "topics" ? given.topics : picked(given.answers, key);
export const labelsIn = (given: Given, step: Step) => step.key === "topics"
  ? given.topics.flatMap((t) => topicById(t)?.name ?? []) : stepOptions(step).filter((o) => chosenIn(given, step.key).includes(o.id)).map((o) => o.label);

export function withChoice(given: Given, step: Step, ids: string[]): Given {
  if (step.key === "topics") return { ...given, topics: ids };
  const value = ids.length === 0 ? undefined : step.key === "avoid" ? ids : ids[0];
  return { ...given, answers: { ...given.answers, [step.key]: value } as Answers };
}

/** Segundos que se tarda en contestar, para decir cuánto queda. */
const seconds = (step: Step) => (step.message ? 16 : step.max ? 12 : 8);
/** Vista del pasaje, tamaño de letra, ejemplo, viaje y permiso. */
const EXTRAS = 34;
export const timeLeft = (from: number) => STEPS.slice(from).reduce((n, s) => n + seconds(s), EXTRAS);
export function timeLabel(from: number) {
  const minutes = Math.round(timeLeft(from) / 60);
  return minutes < 1 ? "Queda menos de 1 min" : minutes === 1 ? "Queda 1 min" : `Quedan ${minutes} min`;
}
