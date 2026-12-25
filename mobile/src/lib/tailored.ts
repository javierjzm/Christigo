/** Lecturas a medida: las elige la IA y van aparte del viaje de 90 días. */
export type TailoredDay = { ref: string; title: string; reason: string };
export type Tailored = { id: string; title: string; days: TailoredDay[]; done: number[] };

export const DAY_OPTIONS = [3, 5, 7];

/** El primer día sin leer, contando desde 1. Undefined si está todo leído. */
export const nextDay = (set: Tailored) => {
  const at = set.days.findIndex((_, i) => !set.done.includes(i + 1));
  return at < 0 ? undefined : at + 1;
};
export const isRead = (set: Tailored) => nextDay(set) === undefined;
export const progress = (set: Tailored) => isRead(set) ? `${set.days.length} días hechos` : set.done.length ? `${set.done.length} de ${set.days.length} días` : `${set.days.length} días`;
