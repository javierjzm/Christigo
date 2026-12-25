import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { JOURNEY } from "@/data/journey";
import { passageText } from "@/lib/bible";
import { dailyOrder, planVerses } from "@/lib/daily";
import { addDays, daysBetween } from "@/lib/dates";
import { momentOf, offerText, opening, planOffers, priceTexts } from "@/lib/offer";

test("sin aceptarlas no hay ofertas, y nunca más de una por semana", () => {
  expect(planOffers("2026-12-25", 14, null, [])).toEqual([]);
  // Abrir la app cada día y volver a programar no las junta ni las retrasa.
  const sent = new Set(Array.from({ length: 40 }, (_, i) => planOffers(addDays("2026-12-25", i), 14, "2026-12-25", []).map((o) => o.date)).flat());
  const dates = [...sent].sort();
  expect(dates[0]).toBe("2027-01-01");
  for (let i = 1; i < dates.length; i++) expect(daysBetween(dates[i - 1], dates[i])).toBe(7);
  expect(planOffers("2026-12-25", 14, "2026-12-25", ["Uno", "Dos"]).map((o) => o.about)).toEqual(["Uno"]);
});

test("la oferta se presenta como tal, con sus dos precios, y no cuenta lo que se lee si no se ha dejado", () => {
  for (const show of [true, false]) {
    const { title, body } = offerText("Qué hace Job con una pérdida así", show);
    expect(title).toContain("Oferta");
    expect(body).toContain(priceTexts().month);
    expect(body).toContain(priceTexts().year);
    expect(body.includes("Job")).toBe(show);
  }
});

test("el precio anual se explica con la moneda de cada país, y solo dice «la mitad» si lo es", () => {
  const plain = (text: string) => text.replaceAll("\u00a0", " ");
  expect(plain(priceTexts().yearly)).toBe("Un pago al año. Sale a 5 € al mes, la mitad.");
  const pesos = priceTexts({ currency: "MXN", month: { text: "$199.00", amount: 199 }, year: { text: "$1,499.00", amount: 1499 } });
  expect(plain(pesos.year)).toBe("$1,499.00 al año");
  expect(plain(pesos.yearly)).toBe("Un pago al año. Sale a 124,92 MXN al mes.");
});

test("la invitación cambia al séptimo día y al terminar una etapa", () => {
  const usual = momentOf({ count: 3 });
  expect(momentOf({ count: 7, stage: { name: "Jonás", days: 4 } })).toContain("7 lecturas");
  expect(momentOf({ count: 9, stage: { name: "Jonás", days: 4 } })).toContain("«Jonás», 4 lecturas");
  expect(momentOf({ count: 9, stage: { name: "Una", days: 1 } })).toBe(usual);
  for (const day of JOURNEY.flatMap((p) => p.stages).flatMap((s) => s.days)) {
    const first = opening(day.meaning);
    expect(day.meaning.startsWith(first), day.key).toBe(true);
    expect(first.length / day.meaning.length, day.key).toBeLessThan(0.45);
    expect(first.length, day.key).toBeGreaterThan(12);
  }
});

test("el widget lleva un versículo por cambio, y el de muestra es literal", () => {
  const order = dailyOrder([], []);
  const plan = planVerses("2026-12-25", 30, { key: order[0], since: "2026-12-25", read: null }, order, () => false);
  expect(plan[0]).toEqual({ date: "2026-12-25", key: order[0] });
  expect(plan).toHaveLength(10);
  expect(new Set(plan.map((v) => v.key)).size).toBe(10);
  for (const os of ["ios", "android"]) {
    const file = readFileSync(new URL(`../src/widgets/verse.${os}.tsx`, import.meta.url), "utf8");
    expect(file).toContain(`text: "${passageText("PSA 56:3")}"`);
  }
});
