import { describe, expect, test } from "vitest";
import { BOOKS } from "@/data/books";
import { PLANS } from "@/data/plans";
import { TOPICS } from "@/data/topics";
import { ART, artOf, PLAN_ART, TOPIC_ART } from "@/lib/art";
import { chapterCount, getChapter, getPassage } from "@/lib/bible";
import { dailyFeed, excerpt } from "@/lib/feed";
import { buildStory, labelCapacity, SERIES, splitText } from "@/lib/story";
import { parseThread } from "@/lib/thread";

test("cada tema y cada plan tiene su cuadro", () => {
  for (const t of TOPICS) expect(ART[TOPIC_ART[t.id]]).toBeDefined();
  for (const p of PLANS) expect(ART[PLAN_ART[p.id]]).toBeDefined();
});

describe("historias", () => {
  test("cada parte existe, con encuadres dentro del cuadro", () => {
    for (const s of SERIES) s.parts.forEach((part, i) => {
      expect(getPassage(part.ref).length, part.ref).toBeGreaterThan(0);
      const story = buildStory({ serie: s.id, parte: String(i + 1) })!;
      expect(Boolean(story.next)).toBe(i < s.parts.length - 1);
      for (const { shot: [art, x, y, zoom] } of story.slides) {
        expect(ART[art]).toBeDefined();
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(Math.max(x, y)).toBeLessThanOrEqual(100);
        expect(zoom).toBeGreaterThanOrEqual(1);
      }
    });
  });
  test("cualquier capítulo de la Biblia cabe entero en páginas", () => {
    for (const book of Object.keys(BOOKS)) for (let c = 1; c <= chapterCount(book); c++) {
      const story = buildStory({ libro: book, capitulo: String(c) });
      const verses = getChapter(book, c);
      expect(story, `${book} ${c}`).not.toBeNull();
      const plain = (s: string) => s.replace(/\s+/g, "");
      expect(plain(story!.slides.map((s) => s.text).join(""))).toBe(plain(verses.map((v) => v.text).join("")));
      expect(Math.max(...story!.slides.map((s) => s.text.length))).toBeLessThanOrEqual(260);
    }
  });
  test("empieza en el versículo pedido y rechaza lo que no existe", () => {
    const story = buildStory({ libro: "JOH", capitulo: "3", v: "16" })!;
    expect(story.slides[story.start].number).toBe(16);
    for (const p of [{}, { libro: "XXX", capitulo: "1" }, { libro: "JOH", capitulo: "99" }, { serie: "no" }, { plan: "salmos", dia: "9" }, { pasajes: "MAT 99:1" }]) {
      expect(buildStory(p)).toBeNull();
    }
  });
  test("los planes se leen como historias", () => {
    for (const p of PLANS) p.days.forEach((_, i) => expect(buildStory({ plan: p.id, dia: String(i + 1) })?.question).toBeTruthy());
  });
  test("con letra grande las páginas son más cortas", () => {
    expect(labelCapacity(357, 560, 1)).toBe(260);
    expect(labelCapacity(357, 560, 2)).toBeLessThan(200);
    expect(splitText("Uno, dos y tres; cuatro, cinco y seis.", 24)).toEqual(["Uno, dos y tres;", "cuatro, cinco y seis."]);
  });
});

describe("muro", () => {
  test("cinco publicaciones distintas, iguales todo el día y otras mañana", () => {
    const today = dailyFeed("2026-12-24", ["calma"]);
    expect(new Set(today.map((p) => p.ref)).size).toBe(5);
    expect(dailyFeed("2026-12-24", ["calma"])).toEqual(today);
    expect(dailyFeed("2026-12-25", ["calma"]).map((p) => p.ref)).not.toEqual(today.map((p) => p.ref));
    expect(dailyFeed("2026-12-24", TOPICS.map((t) => t.id))).toHaveLength(5);
    expect(dailyFeed("2026-12-24", [])).toHaveLength(5);
  });
  test("cada publicación abre una historia y su texto cabe", () => {
    for (let d = 1; d <= 28; d++) for (const p of dailyFeed(`2027-02-${d}`, ["perdon"])) {
      expect(buildStory(p.story), p.ref).not.toBeNull();
      expect(ART[artOf(p.ref)]).toBeDefined();
      expect(excerpt(p.ref).text.length).toBeLessThan(270);
    }
  });
});

describe("hilo", () => {
  const types = (s: string, w = false) => parseThread(s, w).map((b) => b.type);
  test("une los pasajes con lo que aporta cada uno", () => {
    expect(parseThread("Huye por otra razón.\n\n[[JON 1:3]]\nSe va.\n\n[[JON 4:2]]\nLo confiesa.\n\nDónde no hay acuerdo: es historia o parábola.\n\n¿Y tú?")).toEqual([
      { type: "text", text: "Huye por otra razón." },
      { type: "thread", links: [{ ref: "JON 1:3", note: "Se va." }, { ref: "JON 4:2", note: "Lo confiesa." }] },
      { type: "dispute", text: "es historia o parábola." },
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
    expect(parseThread("Mira.\n\n[[MAT 99:1]]\nNota.")).toEqual([{ type: "text", text: "Mira." }, { type: "text", text: "Nota." }]);
    for (const cut of ["[", "[[", "[[MAT 6", "[[MAT 6:34", "[[MAT 6:34]"]) expect(parseThread(`Uno.\n\n${cut}`, true)).toEqual([{ type: "text", text: "Uno." }]);
  });
});
