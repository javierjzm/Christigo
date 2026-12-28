import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import PAINTINGS from "@/data/paintings.json";
import { ART } from "@/lib/art";
import { canvasHeight, canvasOf, piecesOf } from "@/lib/paint";
import { buildJourney } from "@/lib/route";

const stages = buildJourney({}, []).flatMap((p) => p.stages);
const paint = path.resolve(__dirname, "../assets/paint");
const some = (...keys: string[]) => (key: string) => keys.includes(key);

describe("cuadros", () => {
  test("cada etapa tiene un cuadro propio, con un trozo por día", () => {
    expect(Object.keys(PAINTINGS)).toEqual(stages.map((s) => s.id));
    const arts = stages.map((s) => canvasOf(s, some()).art);
    expect(new Set(arts).size).toBe(stages.length);
    for (const s of stages) {
      const canvas = canvasOf(s, some());
      expect(s.art, s.id).toBe(canvas.art);
      expect(ART[canvas.art], s.id).toBeDefined();
      expect(canvas.all, s.id).toBe(s.steps.length);
      expect(new Set(canvas.missing).size, s.id).toBe(canvas.all);
      // Va detrás de "Hoy pintas".
      for (const name of canvas.missing) expect(name, s.id).toMatch(/^(el|la|los|las|a|al) /);
    }
  });
  test("el dibujo y todos sus trozos están preparados y no pesan demasiado", () => {
    let size = 0;
    for (const s of stages) {
      const files = readdirSync(path.join(paint, s.id)).sort();
      expect(files, s.id).toEqual([...s.steps.map((_, i) => `${i + 1}.webp`), "dibujo.webp"].sort());
      for (const f of files) size += statSync(path.join(paint, s.id, f)).size;
      expect(existsSync(path.resolve(paint, "../art", `${s.art}.jpg`)), s.id).toBe(true);
    }
    expect(readdirSync(paint).sort()).toEqual(stages.map((s) => s.id).sort());
    expect(size).toBeLessThan(8e6);
  });
  test("se pinta en orden aunque los días se lean en otro", () => {
    const rut = stages.find((s) => s.id === "historia-rut")!;
    const none = canvasOf(rut, some());
    expect([none.made, none.last, none.next]).toEqual([0, undefined, "el cielo y los árboles"]);
    const one = canvasOf(rut, some("historia-rut/3"));
    expect([one.made, one.last, one.next]).toEqual([1, "el cielo y los árboles", "el campo de espigas"]);
    expect(piecesOf(one)).toBe("1 de 4 trozos pintados");
    const all = canvasOf(rut, () => true);
    expect([all.whole, all.last, all.next, all.missing]).toEqual([true, "a Rut", undefined, []]);
    expect(piecesOf(all)).toBe("Cuadro terminado");
  });
  test("con letra grande o pantalla baja se encoge el cuadro, no el texto", () => {
    expect(canvasHeight(568, 1) / 568).toBeLessThan(canvasHeight(844, 1) / 844);
    expect(canvasHeight(844, 1.5)).toBeLessThan(canvasHeight(844, 1));
    expect(canvasHeight(300, 3)).toBe(120);
  });
});
