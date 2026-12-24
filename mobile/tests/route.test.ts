import { describe, expect, test } from "vitest";
import { PLANS, STAGE_IDS, STORY_PARTS } from "@/data/plans";
import { options, type Answers } from "@/data/quiz";
import { TALKS } from "@/data/talks";
import { TOPICS } from "@/data/topics";
import { partsDone, PROFILES, stepByKey, stepsOf } from "@/lib/profiles";
import { buildRoute, isWhole, missingInAccount, nextStep, placeOf, propose } from "@/lib/route";
import { buildStory, SERIES } from "@/lib/story";

const none = () => false;
const readers: [Answers, string[]][] = [
  ...options("interest").map((o) => [{ interest: o.id }, []] as unknown as [Answers, string[]]),
  ...TOPICS.map((t): [Answers, string[]] => [{}, [t.id]]),
  [{ mood: "duras" }, []], [{}, ["calma", "perdon", "familia"]], [{}, []],
];

describe("camino", () => {
  test("empieza con tres pasos distintos, cortos y gratis, con cualquier respuesta", () => {
    for (const [answers, topics] of readers) {
      const [first, ...rest] = buildRoute(answers, topics, []);
      expect(rest).toEqual([]);
      expect(new Set(first.steps.map((s) => s.key)).size).toBe(3);
      expect(new Set(first.steps.map((s) => s.title)).size).toBe(3);
    }
  });
  test("cada paso se abre, se anota con su clave, cabe en seis minutos y tiene de qué hablar", () => {
    const all = [...PROFILES.flatMap((p) => stepsOf(p.id)), ...readers.flatMap(([a, t]) => buildRoute(a, t, [])[0].steps)];
    for (const s of all) {
      expect(buildStory(s.story)?.done, s.key).toEqual({ kind: "step", key: s.key });
      expect(stepByKey(s.key)?.ref).toBe(s.ref);
      expect(s.minutes).toBeGreaterThan(0);
      expect(s.minutes, s.key).toBeLessThanOrEqual(6);
      expect(TALKS[s.key]?.length, s.key).toBeGreaterThanOrEqual(2);
    }
    for (const key of Object.keys(TALKS)) expect(stepByKey(key), key).toBeDefined();
    for (const p of PROFILES) expect(new Set(stepsOf(p.id).map((s) => s.title)).size, p.id).toBe(p.count);
  });
  test("lo empezado no cambia al cambiar o borrar las respuestas", () => {
    const keys = (topics: string[], begun: string[]) => buildRoute({}, topics, [], begun)[0].steps.map((s) => s.key);
    const begun = keys(["perdon"], []);
    expect(keys(["calma", "familia"], begun)).toEqual(begun);
    expect(keys([], begun)).toEqual(begun);
    // Un pasaje que ya no existe no deja el camino a medias.
    expect(keys(["calma"], [begun[0], "retirado/1", begun[1]])).toEqual(keys(["calma"], []));
  });
  test("solo dice por qué empezó así mientras siga siendo verdad", () => {
    const begun = buildRoute({}, ["perdon"], [])[0];
    const why = (topics: string[]) => buildRoute({}, topics, [], begun.steps.map((s) => s.key))[0];
    expect(why(["perdon"]).why).toBe(begun.why);
    expect(why(["calma"]).why).not.toContain("elegiste");
    expect(why(["calma"]).art).toBe(begun.art);
  });
  test("las etapas elegidas van detrás, en su orden, y se numeran por etapa", () => {
    const stages = buildRoute({}, ["calma"], ["jonas", "no-existe", "monte"]);
    expect(stages.map((s) => s.id)).toEqual(["inicio", "jonas", "monte"]);
    expect(placeOf(stages, "jonas/2")?.label).toBe("Etapa 2, paso 2 de 4");
    expect(placeOf(stages, "rut/1")).toBeNull();
  });
  test("toca el primero sin hacer, en el orden elegido", () => {
    const stages = buildRoute({}, ["calma"], ["jonas", "monte"]);
    const start = stages[0].steps.map((s) => s.key);
    expect(nextStep(stages, (k) => k === start[0])?.key).toBe(start[1]);
    expect(nextStep(stages, (k) => start.includes(k))?.key).toBe("jonas/1");
    expect(nextStep(stages, (k) => !k.startsWith("monte"))?.key).toBe("monte/1");
    expect(nextStep(stages, () => true)).toBeUndefined();
  });
  test("siempre hay algo que proponer hasta acabarlo todo", () => {
    for (const [answers, topics] of readers) {
      const chosen: string[] = [];
      const did = new Set<string>();
      for (;;) {
        const offer = propose(answers, topics, chosen, (k) => did.has(k));
        if (!offer.length) break;
        expect(offer.length).toBeLessThanOrEqual(3);
        expect(new Set(offer.map((p) => p.id)).size).toBe(offer.length);
        const pick = offer[0];
        chosen.push(pick.id);
        partsDone(pick, none).forEach((_, i) => did.add(`${pick.id}/${i + 1}`));
      }
      const [, ...stages] = buildRoute(answers, topics, chosen);
      expect(stages.every((s) => isWhole(s, (k) => did.has(k)))).toBe(true);
      // Solo queda fuera lo que repite pasajes de otra etapa.
      expect(chosen.length).toBe(PROFILES.length - 4);
    }
  });
  test("a la cuenta sube solo lo que le falta, y un tema solo con permiso", () => {
    const parts = ["calma/1", "jonas/1", "jonas/2", "monte/3", "hoy/2026-12-24", "GEN 3"];
    expect(missingInAccount(parts, { jonas: [1] }, [])).toEqual([{ plan: "jonas", day: 2 }, { plan: "monte", day: 3 }]);
    expect(missingInAccount(parts, { jonas: [1, 2], monte: [3] }, ["calma"])).toEqual([{ plan: "calma", day: 1 }]);
  });
  test("el servidor conoce las partes de cada historia y ninguna se confunde con un plan o un tema", () => {
    expect(STORY_PARTS).toEqual(Object.fromEntries(SERIES.map((s) => [s.id, s.parts.length])));
    expect([...STAGE_IDS].sort()).toEqual(PROFILES.map((p) => p.id).sort());
    const ids = [...PLANS, ...TOPICS, ...SERIES].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
