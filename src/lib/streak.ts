import { addDays, weekStart } from "./dates";

/** Días por semana (lunes a domingo) que se pueden saltar sin que la racha termine. */
export const PAUSES_PER_WEEK = 2;

export type DayState = "read" | "pause" | "none" | "pending";
export type Streak = { count: number; total: number; days: { date: string; state: DayState }[] };

/**
 * Racha con pausas gratuitas y automáticas. Hoy nunca cuenta en contra: hasta que
 * acaba el día está "pending". El total de lecturas no baja aunque la racha termine.
 */
export function computeStreak(readDates: Iterable<string>, today: string, window = 14): Streak {
  const read = new Set(readDates);
  const first = [...read].sort()[0];
  const states = new Map<string, DayState>();
  const pauses = new Map<string, number>();
  let count = 0;
  let start = today; // lectura más antigua de la racha actual

  states.set(today, read.has(today) ? "read" : "pending");
  if (read.has(today)) count++;

  if (first) {
    for (let day = addDays(today, -1); day >= first; day = addDays(day, -1)) {
      if (read.has(day)) {
        count++;
        start = day;
        states.set(day, "read");
        continue;
      }
      const week = weekStart(day);
      const used = pauses.get(week) ?? 0;
      if (used >= PAUSES_PER_WEEK) break;
      pauses.set(week, used + 1);
      states.set(day, "pause");
    }
  }

  // Una pausa solo tiene sentido entre dos días de la misma racha.
  const days = Array.from({ length: window }, (_, i) => {
    const date = addDays(today, i - window + 1);
    let state = states.get(date) ?? (read.has(date) ? "read" : "none");
    if (state === "pause" && date < start) state = "none";
    if (state === "pause" && count === 0) state = "none";
    return { date, state };
  });

  return { count, total: read.size, days };
}
