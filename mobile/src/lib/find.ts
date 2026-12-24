import { BOOKS } from "@/data/books";
import { chapterCount, getChapter } from "./bible";

export const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

export const findBooks = (query: string) => {
  const q = plain(query).replace(/ ?\d+([:., ]\d*)?$/, "") || plain(query);
  return Object.entries(BOOKS).filter(([, name]) => plain(name).includes(q)).map(([code, name]) => ({ code, name }));
};

/** Reconoce "Juan 3:16", "1 corintios 13" o "sal 23". */
export function findPlace(query: string): { book: string; chapter: number; verse?: number } | null {
  const m = /^((?:[123] ?)?[a-z ]+?) ?(\d+)(?:[:., ] ?(\d+))?$/.exec(plain(query));
  if (!m) return null;
  const name = m[1].trim().replace(/^([123])(?=[a-z])/, "$1 ");
  const names = Object.entries(BOOKS).map(([code, n]) => ({ code, name: plain(n) }));
  const found = names.find((b) => b.name === name) ?? names.find((b) => b.name.startsWith(name));
  const chapter = Number(m[2]);
  if (!found || chapter < 1 || chapter > chapterCount(found.code)) return null;
  const verse = m[3] ? Number(m[3]) : undefined;
  if (verse && !getChapter(found.code, chapter).some((v) => v.number === verse)) return null;
  return { book: found.code, chapter, verse };
}
