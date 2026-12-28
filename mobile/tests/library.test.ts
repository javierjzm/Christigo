import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { ART, PART_LAND } from "@/lib/art";
import { SHELVES, VOLUMES } from "@/lib/library";
import { buildJourney } from "@/lib/route";

describe("Biblia", () => {
  test("los 66 libros van numerados y en orden", () => {
    expect(VOLUMES.map((v) => v.number)).toEqual(Array.from({ length: 66 }, (_, i) => i + 1));
    expect([VOLUMES[0].name, VOLUMES[38].name, VOLUMES[39].name, VOLUMES[65].name]).toEqual(["Génesis", "Malaquías", "Mateo", "Apocalipsis"]);
    expect(SHELVES.map((s) => s.books.length)).toEqual([5, 12, 5, 17, 4, 1, 21, 1]);
  });
});

describe("paisajes del viaje", () => {
  test("cada parte tiene el suyo, sin repetir", () => {
    expect(Object.keys(PART_LAND)).toEqual(buildJourney({}, []).map((p) => p.id));
    const arts = Object.values(PART_LAND).map((l) => l.art);
    expect(new Set(arts).size).toBe(arts.length);
    for (const art of arts) expect(ART[art]).toBeDefined();
  });
  test("quien camina está preparado y pesa poco", () => {
    const file = path.resolve(__dirname, "../assets/walker.webp");
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(80_000);
  });
});
