import { describe, expect, test } from "vitest";
import { PLANS, STAGE_IDS, STORY_PARTS } from "@/data/plans";
import { options, type Answers } from "@/data/quiz";
import { TALKS } from "@/data/talks";
import { TOPICS } from "@/data/topics";
import { cardsOf } from "@/lib/cards";
import { PROFILES, stepByKey, stepsOf } from "@/lib/profiles";
import { buildJourney, inOrder, isWhole, missingInAccount, pending, placeOf, withSame, type Part } from "@/lib/route";
import { buildStory, SERIES } from "@/lib/story";

const readers: [Answers, string[]][] = [
  ...options("interest").map((o) => [{ interest: o.id }, []] as unknown as [Answers, string[]]),
  ...TOPICS.map((t): [Answers, string[]] => [{}, [t.id]]),
  [{ mood: "duras" }, []], [{}, ["calma", "perdon", "familia"]], [{}, []],
];

const keysOf = (parts: Part[]) => parts.flatMap((p) => p.stages).flatMap((s) => s.steps).map((s) => s.key);
const first = (parts: Part[]) => parts[0].stages[0];

describe("viaje", () => {
  test("empieza con tres lecturas distintas y cortas, con cualquier respuesta", () => {
    for (const [answers, topics] of readers) {
      const { steps } = first(buildJourney(answers, topics));
      expect(new Set(steps.map((s) => s.key)).size).toBe(3);
      expect(new Set(steps.map((s) => s.title)).size).toBe(3);
    }
  });
  test("cada día se abre, se anota con su clave, cabe en ocho minutos y tiene explicación", () => {
    const all = [...PROFILES.flatMap((p) => stepsOf(p.id)), ...readers.flatMap(([a, t]) => first(buildJourney(a, t)).steps)];
    for (const s of all) {
      expect(buildStory(s.story)?.done, s.key).toEqual({ kind: "step", key: s.key });
      expect(stepByKey(s.key)?.ref).toBe(s.ref);
      expect(s.minutes).toBeGreaterThan(0);
      expect(s.minutes, s.key).toBeLessThanOrEqual(6);
      expect(TALKS[s.key]?.length, s.key).toBeGreaterThanOrEqual(2);
    }
    for (const key of Object.keys(TALKS)) expect(stepByKey(key), key).toBeDefined();
    for (const p of PROFILES) expect(new Set(stepsOf(p.id).map((s) => s.title)).size, p.id).toBe(stepsOf(p.id).length);
  });
  test("no repite ninguna lectura ni ningún pasaje entero", () => {
    const parts = buildJourney({}, []);
    const refs = parts.slice(1).flatMap((p) => p.stages).flatMap((s) => s.steps).map((s) => s.ref);
    expect(new Set(refs).size).toBe(refs.length);
    expect(new Set(keysOf(parts)).size).toBe(keysOf(parts).length);
  });
  test("lo leído en una etapa retirada sigue contando", () => {
    const old = (...keys: string[]) => withSame((k) => keys.includes(k));
    expect(old("hijo/1")("parabolas/3")).toBe(true);
    expect(old("rut/1")("historia-rut/1")).toBe(false);
    expect(old("rut/1", "rut/2")("historia-rut/1")).toBe(true);
    expect(old()("jonas/1")).toBe(false);
  });
  test("lo empezado no cambia al cambiar o borrar las respuestas", () => {
    const keys = (topics: string[], begun: string[]) => first(buildJourney({}, topics, begun)).steps.map((s) => s.key);
    const begun = keys(["perdon"], []);
    expect(keys(["calma", "familia"], begun)).toEqual(begun);
    expect(keys([], begun)).toEqual(begun);
    // Un pasaje que ya no existe no deja el viaje a medias.
    expect(keys(["calma"], [begun[0], "retirado/1", begun[1]])).toEqual(keys(["calma"], []));
  });
  test("solo dice por qué empezó así mientras siga siendo verdad", () => {
    const begun = first(buildJourney({}, ["perdon"]));
    const why = (topics: string[]) => first(buildJourney({}, topics, begun.steps.map((s) => s.key)));
    expect(why(["perdon"]).why).toBe(begun.why);
    expect(why(["calma"]).why).not.toContain("elegiste");
    expect(why(["calma"]).art).toBe(begun.art);
  });
  test("sin preferencia sigue la Biblia; con ella, empieza por esa parte", () => {
    const parts = buildJourney({}, []);
    const bible = parts.flatMap((p) => p.stages);
    expect(inOrder(parts, [])).toEqual(bible);
    for (const o of options("interest")) {
      const stages = inOrder(parts, [], o.id as Answers["interest"]);
      expect(stages[0].id).toBe("inicio");
      expect([...stages].map((s) => s.id).sort()).toEqual(bible.map((s) => s.id).sort());
    }
    expect(inOrder(parts, [], "jesus")[1].id).toBe("monte");
  });
  test("la etapa pedida pasa delante, y una retirada lleva a la que la sustituye", () => {
    const parts = buildJourney({}, []);
    expect(inOrder(parts, ["jonas", "no-existe", "monte"]).slice(0, 3).map((s) => s.id)).toEqual(["jonas", "monte", "inicio"]);
    expect(inOrder(parts, ["rut", "historia-rut"]).slice(0, 2).map((s) => s.id)).toEqual(["historia-rut", "inicio"]);
    expect(placeOf(parts, "jonas/2")).toMatchObject({ part: { id: "reyes" }, stage: { id: "jonas" } });
    expect(placeOf(parts, "rut/1")).toBeNull();
  });
  test("toca lo primero sin hacer, hasta acabarlo todo", () => {
    const parts = buildJourney({}, ["calma"]);
    const did = new Set<string>();
    const total = keysOf(parts).length;
    for (let n = 0; n < total; n++) {
      const [next, after] = pending(inOrder(parts, ["jonas"]), (k) => did.has(k));
      if (n === 0) expect([next.key, after.key]).toEqual(["jonas/1", "jonas/2"]);
      expect(did.has(next.key)).toBe(false);
      did.add(next.key);
    }
    expect(pending(inOrder(parts, []), (k) => did.has(k))).toEqual([]);
    expect(parts.flatMap((p) => p.stages).every((s) => isWhole(s, (k) => did.has(k)))).toBe(true);
  });
});

describe("tarjetas del día", () => {
  const all = buildJourney({}, []).flatMap((p) => p.stages).flatMap((s) => s.steps);
  test("empiezan por el versículo si toca, y siempre tienen lectura y cierre", () => {
    for (const step of all) for (const premium of [true, false]) {
      const cards = cardsOf(step, true, premium);
      expect(cards[0]).toBe("verse");
      expect(cards.at(-1)).toBe("close");
      expect(cards).toContain("reading");
      expect(cards.length).toBeLessThanOrEqual(6);
      expect(cardsOf(step, false, premium)).toEqual(cards.slice(1));
    }
  });
  test("sin Premium no hay explicación ni charla, y una sola invitación", () => {
    for (const step of all) {
      const free = cardsOf(step, true, false);
      expect(free).not.toContain("talk");
      expect(free).not.toContain("meaning");
      expect(free.filter((c) => c === "invite")).toHaveLength(1);
      expect(cardsOf(step, true, true)).toEqual(expect.arrayContaining(["meaning", "talk"]));
      expect(cardsOf(step, true, true)).not.toContain("invite");
    }
  });
});

describe("cuenta", () => {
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
