import PAINTINGS from "@/data/paintings.json";
import { ART, type ArtId } from "./art";
import type { Stage } from "./route";

/** El nombre de cada trozo, tal como sigue a "Hoy pintas", y las manchas que ocupa. */
type Plan = { art: ArtId; title: string; parts: [name: string, ...ovals: number[][]][] };
const PLAN = PAINTINGS as unknown as Record<string, Plan>;

/** El cuadro de una etapa y lo que lleva pintado. */
export type Canvas = {
  stage: string; art: ArtId; title: string; credit: string;
  /** Ancho entre alto. */
  ratio: number;
  made: number; all: number; whole: boolean;
  /** El último trozo pintado, el que toca y los que faltan. */
  last?: string; next?: string; missing: string[];
};

/** Los trozos se pintan en su orden aunque los días se lean en otro: así lo importante queda para el final. */
export function canvasOf(stage: Stage, done: (key: string) => boolean): Canvas {
  const { art, title, parts } = PLAN[stage.id];
  const names = parts.map(([name]) => name);
  const made = stage.steps.filter((s) => done(s.key)).length;
  return {
    stage: stage.id, art, title, credit: ART[art].credit, ratio: ART[art].width / ART[art].height,
    made, all: names.length, whole: made === names.length, last: names[made - 1], next: names[made], missing: names.slice(made),
  };
}

export const piecesOf = ({ made, all, whole }: Canvas) =>
  whole ? "Cuadro terminado" : made ? `${made} de ${all} trozos pintados` : `Sin empezar, ${all === 1 ? "1 trozo" : `${all} trozos`}`;

/** Alto máximo del cuadro. Con letra grande o pantalla baja se encoge él antes que el texto: el botón tiene que verse. */
export const canvasHeight = (height: number, scale: number, share = 0.4) => Math.round(Math.max(120, (height * share * (height < 620 ? 0.68 : 1)) / Math.max(1, scale)));
