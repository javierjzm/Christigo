import { spawnSync } from "node:child_process";
import path from "node:path";
import { expect, test } from "vitest";
import { BOOKS } from "@/data/books";
import { chapterCount, neighbour } from "@/lib/bible";
import { findBooks, findPlace } from "@/lib/find";

test("los datos copiados coinciden con los del servidor", () => {
  const script = path.resolve(import.meta.dirname, "../scripts/sync.mjs");
  const { status, stderr } = spawnSync(process.execPath, [script, "--check"], { encoding: "utf8" });
  expect(stderr).toBe("");
  expect(status).toBe(0);
});

test("se puede recorrer la Biblia entera capítulo a capítulo", () => {
  let place: { book: string; chapter: number } | null = { book: "GEN", chapter: 1 };
  let count = 0;
  const books = Object.keys(BOOKS);
  while (place) { count++; place = neighbour(place.book, place.chapter, 1); }
  expect(books).toHaveLength(66);
  expect(count).toBe(books.reduce((n, b) => n + chapterCount(b), 0));
  expect(neighbour("GEN", 1, -1)).toBeNull();
  expect(neighbour("MAT", 1, -1)).toEqual({ book: "MAL", chapter: 4 });
});

test("el buscador entiende referencias escritas de varias formas", () => {
  expect(findPlace("Juan 3:16")).toEqual({ book: "JOH", chapter: 3, verse: 16 });
  expect(findPlace("1 corintios 13")).toEqual({ book: "1CO", chapter: 13, verse: undefined });
  expect(findPlace("1corintios 13")).toEqual({ book: "1CO", chapter: 13, verse: undefined });
  expect(findPlace("  génesis   1.3 ")).toEqual({ book: "GEN", chapter: 1, verse: 3 });
  expect(findPlace("GENESIS 2, 4")).toEqual({ book: "GEN", chapter: 2, verse: 4 });
  for (const wrong of ["Juan", "Juan 99", "Juan 3:99", "Juan 0", "nada 3", "", "3"]) expect(findPlace(wrong)).toBeNull();
});

test("la lista de libros se filtra sin tildes y admite la referencia entera", () => {
  expect(findBooks("")).toHaveLength(66);
  expect(findBooks("exodo").map((b) => b.code)).toEqual(["EXO"]);
  expect(findBooks("Rut 2").map((b) => b.code)).toEqual(["RUT"]);
  expect(findBooks("zzz")).toEqual([]);
});
