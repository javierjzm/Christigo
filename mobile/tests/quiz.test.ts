import { describe, expect, test } from "vitest";
import { getPassage } from "@/lib/bible";
import { effects, QUIZ_KEYS, options } from "@/data/quiz";
import { ART } from "@/lib/art";
import { preview } from "@/lib/quiz-preview";
import { chosenIn, labelsIn, NOTHING, PARTS, STEPS, stepOptions, timeLabel, timeLeft, withChoice } from "@/lib/quiz-steps";

describe("cuestionario", () => {
  test("lo que es de pago se dice en su pregunta, y siempre queda algo que elegir", () => {
    for (const step of STEPS) {
      const paid = stepOptions(step).filter((o) => o.plan);
      expect(Boolean(step.paid), step.key).toBe(paid.length > 0);
      expect(paid.length, step.key).toBeLessThan(stepOptions(step).length);
    }
    expect(options("length").flatMap((o) => (o.plan ? [o.id] : []))).toEqual(["media", "larga"]);
  });
  test("pregunta todo lo que se guarda, por partes y en orden", () => {
    expect(STEPS.map((s) => s.key).sort()).toEqual([...QUIZ_KEYS, "topics"].sort());
    expect(STEPS.map((s) => s.part)).toEqual(STEPS.map((s) => s.part).sort());
    expect(new Set(STEPS.map((s) => s.part)).size).toBe(PARTS.length);
    for (const s of STEPS) expect(ART[s.art], s.key).toBeDefined();
  });
  test("dura unos tres minutos y lo que queda nunca crece", () => {
    expect(timeLeft(0)).toBeGreaterThanOrEqual(150);
    expect(timeLeft(0)).toBeLessThanOrEqual(210);
    expect(timeLabel(0)).toBe("Quedan 3 min");
    STEPS.forEach((_, i) => { if (i) expect(timeLeft(i)).toBeLessThan(timeLeft(i - 1)); });
  });
  test("cada respuesta se guarda, se nombra y se puede quitar", () => {
    for (const step of STEPS) for (const o of stepOptions(step)) {
      const given = withChoice(NOTHING, step, [o.id]);
      expect(chosenIn(given, step.key)).toEqual([o.id]);
      expect(labelsIn(given, step)).toEqual([o.label]);
      expect(chosenIn(withChoice(given, step, []), step.key)).toEqual([]);
    }
  });
  test("la muestra tiene sentido con cualquier respuesta", () => {
    for (const key of QUIZ_KEYS) for (const o of options(key)) {
      const sample = preview({ [key]: key === "avoid" ? [o.id] : o.id });
      expect(sample.text.length, `${key} ${o.id}`).toBeGreaterThan(20);
      expect(getPassage(sample.ref).length).toBeGreaterThan(0);
    }
    expect(effects({})).toEqual([]);
  });
});
