import { expect, test } from "vitest";
import { computeStreak } from "@/lib/streak";

// 2026-03-02 es lunes.
const state = (s: ReturnType<typeof computeStreak>, date: string) => s.days.find((d) => d.date === date)?.state;

test("sin lecturas", () => {
  const s = computeStreak([], "2026-03-04");
  expect(s).toMatchObject({ count: 0, total: 0 });
  expect(s.days).toHaveLength(14);
  expect(s.days.at(-1)).toEqual({ date: "2026-03-04", state: "pending" });
});

test("hoy sin leer no rompe la racha", () => {
  expect(computeStreak(["2026-03-02", "2026-03-03"], "2026-03-04").count).toBe(2);
});

test("dos días saltados en una semana son pausas", () => {
  const s = computeStreak(["2026-03-02", "2026-03-05"], "2026-03-05");
  expect(s.count).toBe(2);
  expect(state(s, "2026-03-03")).toBe("pause");
  expect(state(s, "2026-03-04")).toBe("pause");
});

test("el tercer día saltado en la misma semana termina la racha, pero no el total", () => {
  const s = computeStreak(["2026-03-02", "2026-03-06"], "2026-03-06");
  expect(s).toMatchObject({ count: 1, total: 2 });
  expect(state(s, "2026-03-05")).toBe("none");
  expect(state(s, "2026-03-02")).toBe("read");
});

test("las pausas se renuevan el lunes", () => {
  // Sábado y domingo de una semana, lunes y martes de la siguiente.
  expect(computeStreak(["2026-03-06", "2026-03-11"], "2026-03-11").count).toBe(2);
});

test("una racha terminada no muestra pausas sueltas", () => {
  const s = computeStreak(["2026-03-02"], "2026-03-07");
  expect(s.count).toBe(0);
  expect(s.days.some((d) => d.state === "pause")).toBe(false);
});
