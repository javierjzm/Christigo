import { expect, test } from "vitest";
import { BOOKS, NEW_TESTAMENT, OLD_TESTAMENT } from "@/content/books";
import { LIBRARY } from "@/content/library";
import { PLANS } from "@/content/plans";
import { QUESTIONS } from "@/content/questions";
import { hasAnswers, options, QUIZ_KEYS, readAnswers } from "@/content/quiz";
import { TOPIC_IDS, TOPICS } from "@/content/topics";
import { chapterCount, formatRef, getChapter, getPassage, psalmTitle } from "@/lib/bible";

test("todos los pasajes de temas y planes existen completos", () => {
  const refs = [...TOPICS.flatMap((t) => t.passages), ...PLANS.flatMap((p) => p.days)].map((p) => p.ref);
  expect(refs.filter((r) => getPassage(r).length === 0)).toEqual([]);
});

test("las preguntas preparadas citan pasajes que existen y cubren todos los temas", () => {
  const refs = QUESTIONS.flatMap((q) => q.links.map((l) => l.ref));
  expect(refs.filter((r) => getPassage(r).length === 0)).toEqual([]);
  expect(TOPIC_IDS.filter((id) => !QUESTIONS.some((q) => q.topics.includes(id)))).toEqual([]);
});

test("cada plan tiene siete días", () => {
  for (const plan of PLANS) expect(plan.days).toHaveLength(7);
});

test("los 66 libros tienen texto", () => {
  expect(Object.keys(BOOKS)).toHaveLength(66);
  for (const book of Object.keys(BOOKS)) expect(getChapter(book, chapterCount(book))?.length).toBeGreaterThan(0);
});

test("formatea referencias y separa el título de los salmos", () => {
  expect(formatRef("PSA 23:1-4")).toBe("Salmos 23:1-4");
  expect(getPassage("PSA 23:1")[0].text).toBe("Jehová es mi pastor; nada me faltará.");
  expect(psalmTitle("PSA", 23)).toBe("Salmo de David.");
});

test("rechaza referencias imposibles", () => {
  for (const ref of ["PSA 999:1", "XXX 1:1", "JOH 11:35-900", "", "__proto__ 1:1"]) expect(getPassage(ref)).toEqual([]);
  expect(getChapter("constructor", 1)).toBeNull();
  expect(getChapter("PSA", 0)).toBeNull();
});

test("cada opción del cuestionario tiene un identificador único y un texto", () => {
  for (const key of QUIZ_KEYS) {
    const list = options(key);
    expect(new Set(list.map((o) => o.id)).size).toBe(list.length);
    // Se contesta de un vistazo: si no cabe en una línea y pico, sobra texto.
    for (const o of list) expect(o.label.length).toBeLessThanOrEqual(34);
  }
});

test("las respuestas de fuera se limpian y se señalan las desconocidas", () => {
  expect(readAnswers({ tone: "franco", avoid: ["frases", "prueba"], otra: 1 })).toEqual({ answers: { tone: "franco", avoid: ["prueba", "frases"] }, wrong: [] });
  expect(readAnswers({ tone: "raro", avoid: "prueba", style: ["directo"] }).wrong).toEqual(["style", "tone", "avoid"]);
  expect(readAnswers(null)).toEqual({ answers: {}, wrong: [] });
  expect(hasAnswers({ avoid: [] })).toBe(false);
});

test("los 66 libros van en grupos, en su orden y cada uno con su línea", () => {
  expect(LIBRARY.flatMap((g) => Object.keys(g.books))).toEqual(Object.keys(BOOKS));
  for (const g of LIBRARY) for (const [code, line] of Object.entries(g.books)) {
    expect(Object.hasOwn(g.testament === "Antiguo Testamento" ? OLD_TESTAMENT : NEW_TESTAMENT, code), code).toBe(true);
    expect(line, code).toMatch(/^[A-ZÁÉÍÓÚ].{20,70}\.$/);
  }
  expect(getChapter("2JO", 1)).toHaveLength(13);
});
