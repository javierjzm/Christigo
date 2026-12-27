import { beforeEach, describe, expect, test, vi } from "vitest";
import { DEBATES } from "@/data/debates";
import { JOURNEY } from "@/data/journey";
import { QUESTIONS } from "@/data/questions";
import { TALKS } from "@/data/talks";
import { TOPICS } from "@/data/topics";
import { passageText } from "@/lib/bible";
import { dayQuestion } from "@/lib/day-question";
import { writtenOrder } from "@/lib/ideas";
import { cardOf, currentCard, openShare } from "@/lib/share-card";
import type { Item } from "@/lib/talk";

const push = vi.hoisted(() => vi.fn());
vi.mock("expo-router", () => ({ router: { push } }));
beforeEach(() => push.mockClear());

const me = (text: string): Item => ({ key: "a", kind: "me", text });

describe("la pregunta de hoy", () => {
  test("hay una ya escrita para cada día del viaje y para los primeros pasos de cualquier tema", () => {
    const keys = [...JOURNEY.flatMap((p) => p.stages).flatMap((s) => s.days).map((d) => d.key), ...TOPICS.flatMap((t) => [1, 2, 3].map((n) => `${t.id}/${n}`))];
    expect(keys.length).toBeGreaterThanOrEqual(87);
    for (const key of keys) expect(dayQuestion(key, [])?.text, key).toMatch(/\?$/);
  });
  test("no repite la que ya se ha hecho, y al acabarse no queda ninguna", () => {
    const key = JOURNEY[0].stages[0].days[0].key;
    const all = TALKS[key].map((_, n): Item => ({ key: `${n}`, kind: "step", step: key, n }));
    expect(dayQuestion(key, all.slice(0, 1))?.n).toBe(1);
    expect(dayQuestion(key, all)).toBeNull();
    expect(dayQuestion(undefined, [])).toBeNull();
  });
});

describe("preguntas para empezar", () => {
  test("están todas una vez, y a quien duda le salen antes las difíciles", () => {
    const hard = new Set(DEBATES.map((d) => d.id));
    for (const answers of [{}, { motive: "dudas" }, { faith: "no" }] as Parameters<typeof writtenOrder>[0][]) {
      const ids = writtenOrder(answers, []).map((q) => q.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBe(DEBATES.length + QUESTIONS.length);
      expect(ids[0]).toBe("dios-existe");
    }
    expect(writtenOrder({ motive: "dudas" }, []).slice(0, DEBATES.length).every((q) => hard.has(q.id))).toBe(true);
    expect(writtenOrder({}, []).slice(0, 4).some((q) => !hard.has(q.id))).toBe(true);
  });
});

describe("compartir una respuesta", () => {
  test("todo lo escrito por Christigo se puede compartir, con un pasaje que existe", () => {
    for (const { id } of [...DEBATES, ...QUESTIONS]) {
      const card = cardOf([me("x"), { key: "b", kind: "prepared", id }]);
      expect(card, id).toMatchObject({ mine: false });
      expect(card!.say, id).toBeTruthy();
      expect(passageText(card!.ref).length, id).toBeGreaterThan(10);
    }
  });
  test("lo que dice la IA no va en la imagen, y la pregunta se marca como suya", () => {
    const card = cardOf([me("¿Hice mal?"), { key: "b", kind: "answer", content: "No.\n\n[[MAT 6:34]] Habla de mañana." }]);
    expect(card).toEqual({ question: "¿Hice mal?", mine: true, ref: "MAT 6:34" });
    expect(card).not.toHaveProperty("say");
  });
  test("sin respuesta o sin pasaje no hay nada que compartir", () => {
    expect(cardOf([me("x")])).toBeNull();
    expect(cardOf([me("x"), { key: "b", kind: "answer", content: "No lo sé." }])).toBeNull();
  });
  test("abrirla solo lleva a la vista previa", () => {
    const card = { question: "x", mine: false, ref: "MAT 6:34" };
    openShare(card);
    expect(currentCard()).toEqual(card);
    expect(push).toHaveBeenCalledWith("/compartir");
  });
});
