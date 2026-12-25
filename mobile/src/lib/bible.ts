import { CHAPTERS, LOADERS } from "@/data/bible";
import { BOOKS } from "@/data/books";

export type Verse = { number: number; text: string };
export type Ref = { book: string; chapter: number; from: number; to: number };

export function parseRef(ref: string): Ref | null {
  const m = /^(\w{3}) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  if (!m || !BOOKS[m[1]]) return null;
  const from = Number(m[3]);
  return { book: m[1], chapter: Number(m[2]), from, to: m[4] ? Number(m[4]) : from };
}

export function getChapter(book: string, chapter: number): Verse[] {
  const verses = Object.hasOwn(LOADERS, book) ? LOADERS[book]()[chapter - 1] : undefined;
  return (verses ?? []).map((text, i) => ({ number: i + 1, text })).filter((v) => v.text);
}

/** Versículos de una referencia como "PSA 23:1-4". Vacío si no existe completa. */
export function getPassage(ref: string): Verse[] {
  const r = parseRef(ref);
  if (!r || r.to < r.from) return [];
  const verses = getChapter(r.book, r.chapter).filter((v) => v.number >= r.from && v.number <= r.to);
  return verses.length === r.to - r.from + 1 ? verses : [];
}

/** La referencia como se dice en voz alta: "Salmos 23, versículos 1 a 4". */
export function spokenRef(ref: string) {
  const r = parseRef(ref);
  return r ? `${BOOKS[r.book]} ${r.chapter}, ${r.to > r.from ? `versículos ${r.from} a ${r.to}` : `versículo ${r.from}`}` : ref;
}

export const passageText = (ref: string) => getPassage(ref).map((v) => v.text).join(" ");

export function formatRef(ref: string) {
  const r = parseRef(ref);
  return r ? `${BOOKS[r.book]} ${r.chapter}:${r.from}${r.to > r.from ? `-${r.to}` : ""}` : ref;
}

export const chapterCount = (book: string) => (Object.hasOwn(CHAPTERS, book) ? CHAPTERS[book] : 0);

export const psalmTitle = (book: string, chapter: number): string | undefined =>
  book === "PSA" ? (require("@/data/bible/titles.json") as Record<string, string>)[chapter] : undefined;

const CODES = Object.keys(BOOKS);

/** Capítulo anterior o siguiente, pasando de un libro a otro. */
export function neighbour(book: string, chapter: number, step: 1 | -1): { book: string; chapter: number } | null {
  const next = chapter + step;
  if (next >= 1 && next <= chapterCount(book)) return { book, chapter: next };
  const other = CODES[CODES.indexOf(book) + step];
  return other ? { book: other, chapter: step === 1 ? 1 : chapterCount(other) } : null;
}
