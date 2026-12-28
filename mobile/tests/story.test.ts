import { describe, expect, test } from "vitest";
import { BOOKS } from "@/data/books";
import { JOURNEY } from "@/data/journey";
import { TOPICS } from "@/data/topics";
import { ART, STAGE_ART, TOPIC_ART } from "@/lib/art";
import { chapterCount, getChapter, getPassage } from "@/lib/bible";
import { SHOTS } from "@/lib/shots";
import { buildStory, excerpt, pageCapacity } from "@/lib/story";
import { parseThread } from "@/lib/thread";

const days = JOURNEY.flatMap((p) => p.stages).flatMap((s) => s.days);

test("cada tema y cada etapa tiene su cuadro", () => {
  for (const t of TOPICS) expect(ART[TOPIC_ART[t.id]]).toBeDefined();
  expect(Object.keys(STAGE_ART).sort()).toEqual(["inicio", ...JOURNEY.flatMap((p) => p.stages).map((s) => s.id)].sort());
  for (const id of Object.values(STAGE_ART)) expect(ART[id]).toBeDefined();
});

describe("historias", () => {
  test("cada día se lee entero, con encuadres dentro del cuadro", () => {
    expect(Object.keys(SHOTS).sort()).toEqual(days.map((d) => d.key).sort());
    for (const day of days) {
      const story = buildStory({ dia: day.key })!;
      expect(story.pages.flatMap((p) => p.verses), day.key).toEqual(getPassage(day.ref));
      expect(story.question).toBeTruthy();
      for (const [art, x, y, zoom] of SHOTS[day.key]) {
        expect(ART[art]).toBeDefined();
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(Math.max(x, y)).toBeLessThanOrEqual(100);
        expect(zoom).toBeGreaterThanOrEqual(1);
      }
    }
  });
  test("cualquier capítulo de la Biblia sale entero, en páginas de versículos completos", () => {
    for (const book of Object.keys(BOOKS)) for (let c = 1; c <= chapterCount(book); c++) {
      const story = buildStory({ libro: book, capitulo: String(c) });
      const verses = getChapter(book, c);
      expect(story, `${book} ${c}`).not.toBeNull();
      expect(story!.pages.flatMap((p) => p.verses)).toEqual(verses);
      for (const page of story!.pages) {
        expect(getPassage(page.ref)).toHaveLength(page.verses.length);
        // Solo un versículo suelto puede pasar del tamaño pedido.
        if (page.verses.length > 1) expect(page.verses.reduce((n, v) => n + v.text.length, 0)).toBeLessThanOrEqual(300);
      }
    }
  }, 30_000);
  test("empieza en el versículo pedido y rechaza lo que no existe", () => {
    const story = buildStory({ libro: "JOH", capitulo: "3", v: "16" })!;
    expect(story.pages[story.start].verses.map((v) => v.number)).toContain(16);
    for (const p of [{}, { libro: "XXX", capitulo: "1" }, { libro: "JOH", capitulo: "99" }, { dia: "no/1" }, { dia: "salmos/9" }, { pasajes: "MAT 99:1" }]) {
      expect(buildStory(p)).toBeNull();
    }
  });
  test("con letra grande las páginas son más cortas", () => {
    const sizes = [1, 1.35, 2].map((scale) => pageCapacity(390, 844, scale));
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(130);
    expect(buildStory({ libro: "JON", capitulo: "1" }, sizes[2])!.pages.length).toBeGreaterThan(buildStory({ libro: "JON", capitulo: "1" }, sizes[0])!.pages.length);
  });
  test("el principio de un pasaje cabe en un aviso y acaba bien", () => {
    expect(excerpt("PSA 23:1-4", 60)).toBe("Jehová es mi pastor; nada me faltará.");
    for (const t of TOPICS) for (const p of t.passages) expect(excerpt(p.ref, 170).length, p.ref).toBeLessThanOrEqual(204);
  });
});

describe("hilo", () => {
  const types = (s: string, w = false) => parseThread(s, w).map((b) => b.type);
  test("une los pasajes con lo que aporta cada uno", () => {
    expect(parseThread("Huye por otra razón.\n\n[[JON 1:3]]\nSe va.\n\n[[JON 4:2]]\nLo confiesa.\n\nDónde no hay acuerdo: es historia o parábola.\n\n¿Y tú?")).toEqual([
      { type: "text", text: "Huye por otra razón." },
      { type: "thread", links: [{ ref: "JON 1:3", note: "Se va." }, { ref: "JON 4:2", note: "Lo confiesa." }] },
      { type: "dispute", text: "Es historia o parábola." },
      { type: "text", text: "¿Y tú?" },
    ]);
  });
  test("aguanta líneas en blanco de más y pasajes sin nota", () => {
    expect(parseThread("[[JON 1:3]]\n\nSe va.\n\n[[JON 4:2]]\n\nDespedida.")).toEqual([
      { type: "thread", links: [{ ref: "JON 1:3", note: "Se va." }, { ref: "JON 4:2", note: "" }] }, { type: "text", text: "Despedida." },
    ]);
    expect(types("[[JON 1:3]]\nDónde no hay acuerdo: algo.")).toEqual(["thread", "dispute"]);
  });
  test("quita lo que no existe y no enseña referencias a medias", () => {
    // Casos vistos en respuestas reales: otro código para Marcos y una referencia en mitad de una frase.
    expect(parseThread("Mira.\n\n[[MRK 9:24]]\nCree y duda.")).toEqual([{ type: "text", text: "Mira." }, { type: "thread", links: [{ ref: "MAR 9:24", note: "Cree y duda." }] }]);
    expect(parseThread("Reconciliar exige cambio ([[LUK 17:3-4]]). Otros no lo ven así.")).toEqual([{ type: "text", text: "Reconciliar exige cambio (Lucas 17:3-4). Otros no lo ven así." }]);
    expect(parseThread("Lo cuenta Tácito ([[TAC?]]).")).toEqual([{ type: "text", text: "Lo cuenta Tácito." }]);
    expect(parseThread("Mira.\n\n[[MAT 99:1]]\nNota.")).toEqual([{ type: "text", text: "Mira." }, { type: "text", text: "Nota." }]);
    for (const cut of ["[", "[[", "[[MAT 6", "[[MAT 6:34", "[[MAT 6:34]"]) expect(parseThread(`Uno.\n\n${cut}`, true)).toEqual([{ type: "text", text: "Uno." }]);
  });
});
