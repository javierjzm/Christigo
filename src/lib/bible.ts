import { readFileSync } from "node:fs";
import path from "node:path";
import { BOOKS } from "@/content/books";

type Data = { books: Record<string, string[][]>; titles: Record<string, string> };

let data: Data | undefined;
function load(): Data {
  data ??= JSON.parse(readFileSync(path.join(process.cwd(), "data/rv1909.json"), "utf8")) as Data;
  return data;
}

export type Verse = { number: number; text: string };

export function parseRef(ref: string) {
  const m = /^(\w{3}) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  if (!m || !BOOKS[m[1]]) return null;
  const from = Number(m[3]);
  return { book: m[1], chapter: Number(m[2]), from, to: m[4] ? Number(m[4]) : from };
}

/** Versículos de una referencia como "PSA 23:1-4". Vacío si no existe completa. */
export function getPassage(ref: string): Verse[] {
  const r = parseRef(ref);
  if (!r) return [];
  const verses = getChapter(r.book, r.chapter)?.filter((v) => v.number >= r.from && v.number <= r.to) ?? [];
  return verses.length === r.to - r.from + 1 ? verses : [];
}

export function getChapter(book: string, chapter: number): Verse[] | null {
  const verses = Object.hasOwn(load().books, book) ? load().books[book][chapter - 1] : undefined;
  if (!verses) return null;
  return verses.map((text, i) => ({ number: i + 1, text })).filter((v) => v.text);
}

export const psalmTitle = (book: string, chapter: number) =>
  book === "PSA" ? load().titles[chapter] : undefined;

export const chapterCount = (book: string) =>
  Object.hasOwn(load().books, book) ? load().books[book].length : 0;

export function formatRef(ref: string) {
  const r = parseRef(ref);
  if (!r) return ref;
  return `${BOOKS[r.book]} ${r.chapter}:${r.from}${r.to > r.from ? `-${r.to}` : ""}`;
}

export function chapterHref(ref: string) {
  const r = parseRef(ref);
  return r ? `/biblia/${r.book}/${r.chapter}#v${r.from}` : "/biblia";
}
