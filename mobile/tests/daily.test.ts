import { expect, test } from "vitest";
import { TOPICS } from "@/data/topics";
import { dailyOn, dailyOrder, noticeText, planNotices, type Daily } from "@/lib/daily";
import { stepByKey } from "@/lib/profiles";

const none = () => false;
const order = dailyOrder(["calma", "perdon"], ["calma/1", "perdon/1", "calma/2"]);
const at = (key: string, since: string, read: string | null = null): Daily => ({ key, since, read });

test("primero sus temas, alternados, y sin los pasos del camino", () => {
  expect(order.slice(0, 3)).toEqual(["perdon/2", "calma/3", "perdon/3"]);
  expect(order).toHaveLength(TOPICS.flatMap((t) => t.passages).length - 3);
  expect(new Set(order).size).toBe(order.length);
});

test("sin leer sigue el mismo; leído, cambia al día siguiente", () => {
  const first = dailyOn("2026-12-24", null, order, none);
  expect(first).toEqual(at("perdon/2", "2026-12-24"));
  expect(dailyOn("2026-12-25", first, order, none)).toEqual(first);
  const read = { ...first, read: "2026-12-25" };
  expect(dailyOn("2026-12-25", read, order, none)).toEqual(read);
  expect(dailyOn("2026-12-26", read, order, (k) => k === "perdon/2")).toEqual(at("calma/3", "2026-12-26"));
});

test("a los tres días pasa a otro, y el que quedó vuelve al final", () => {
  const first = at("perdon/2", "2026-12-30");
  expect(dailyOn("2027-01-02", first, order, none)).toEqual(at("calma/3", "2027-01-02"));
  // Leídos todos menos ese, vuelve a salir.
  expect(dailyOn("2027-01-05", at("calma/3", "2027-01-02"), order, (k) => k !== "perdon/2").key).toBe("perdon/2");
  // Leídos todos, se empieza de nuevo.
  expect(dailyOn("2027-01-05", at("calma/3", "2027-01-02"), order, () => true).key).toBe("perdon/3");
});

test("los avisos no repiten texto y respetan el día ya leído", () => {
  const plan = planNotices("2026-12-24", 14, false, at("perdon/2", "2026-12-24"), order, none);
  expect(plan).toHaveLength(14);
  expect(plan.slice(0, 4).map((n) => [n.key, n.turn])).toEqual([["perdon/2", 0], ["perdon/2", 1], ["perdon/2", 2], ["calma/3", 0]]);
  expect(new Set(plan.map((n) => noticeText(n, true).body)).size).toBe(14);
  // Leído hoy: mañana, el siguiente.
  expect(planNotices("2026-12-24", 3, true, at("perdon/2", "2026-12-24", "2026-12-24"), order, (k) => k === "perdon/2")[0]).toEqual({ date: "2026-12-25", key: "calma/3", turn: 0 });
  // Hoy ha leído otra cosa: no suena, y mañana sigue este.
  expect(planNotices("2026-12-24", 3, true, at("perdon/2", "2026-12-24"), order, none)[0]).toEqual({ date: "2026-12-25", key: "perdon/2", turn: 1 });
});

test("todos los versículos tienen sus tres avisos, cortos, y ocultos no dicen nada", () => {
  for (const key of dailyOrder([], [])) {
    expect(stepByKey(key), key).toBeDefined();
    const texts = [0, 1, 2].map((turn) => noticeText({ key, turn }, true).body);
    expect(new Set(texts).size, key).toBe(3);
    for (const text of texts) expect(text.length, key).toBeLessThanOrEqual(210);
    expect(noticeText({ key, turn: 0 }, false).title).toBe("Tu versículo de hoy");
  }
});
