export type Totals = { readings: number; plansDone: number; favorites: number };

/** Se consiguen con el uso y no se compran ni se pierden por descansar. */
export function achievements({ readings, plansDone, favorites }: Totals) {
  return [
    { name: "Primera página", goal: "Terminar una lectura", value: readings, target: 1 },
    { name: "Siete lecturas", goal: "En los días que quieras", value: readings, target: 7 },
    { name: "Treinta lecturas", goal: "En los días que quieras", value: readings, target: 30 },
    { name: "Un plan completo", goal: "Terminar los siete días de un plan", value: plansDone, target: 1 },
    { name: "Antología propia", goal: "Guardar diez pasajes", value: favorites, target: 10 },
  ].map((a) => ({ ...a, value: Math.min(a.value, a.target), done: a.value >= a.target }));
}
