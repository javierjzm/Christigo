import { expect, test } from "vitest";
import { getChapter, spokenRef } from "@/lib/bible";
import { isRead, nextDay, progress } from "@/lib/tailored";
import { spokenAnswer } from "@/lib/thread";
import { bestVoice, speechParts } from "@/lib/voices";

const voice = (identifier: string, language = "es-ES", quality = "Default") => ({ identifier, language, quality });

test("elige la voz de España más natural y nunca una de broma", () => {
  expect(bestVoice([
    voice("com.apple.eloquence.es-ES.Grandma"), voice("com.apple.voice.compact.es-ES.Monica"),
    voice("com.apple.voice.enhanced.es-ES.Monica", "es-ES", "Enhanced"), voice("com.apple.voice.premium.es-MX.Paulina", "es-MX", "Enhanced"),
    voice("com.apple.voice.premium.en-US.Ava", "en-US", "Enhanced"),
  ])).toBe("com.apple.voice.enhanced.es-ES.Monica");
  expect(bestVoice([voice("paulina", "es-MX"), voice("ava", "en-US")])).toBe("paulina");
  expect(bestVoice([voice("ava", "en-US")])).toBeUndefined();
});

test("un capítulo largo se parte por el final de una frase, sin perder ni una palabra", () => {
  const text = getChapter("PSA", 119).map((v) => v.text).join(" ");
  const parts = speechParts(text);
  expect(parts.length).toBeGreaterThan(1);
  for (const part of parts) expect(part.length).toBeLessThanOrEqual(3000);
  expect(parts.join(" ").replace(/\s+/g, " ")).toBe(text.replace(/\s+/g, " ").trim());
  expect(speechParts("")).toEqual([]);
  expect(speechParts("a".repeat(7000)).join("")).toHaveLength(7000);
});

test("una respuesta se oye con sus versículos y sin códigos", () => {
  const said = spokenAnswer("Jesús habla de esto.\n\n[[MAT 6:34]]\nHoy ya tiene bastante.\n\nDónde no hay acuerdo: unos lo leen de otra forma.");
  expect(said).toContain("Mateo 6, versículo 34");
  expect(said).toContain("Hoy ya tiene bastante.");
  expect(said).toContain("Dónde no hay acuerdo. unos");
  expect(said).not.toMatch(/\[\[|MAT/);
  expect(spokenRef("PSA 23:1-4")).toBe("Salmos 23, versículos 1 a 4");
});

test("las lecturas a medida saben qué día toca", () => {
  const day = { ref: "PSA 23:1-4", title: "El pastor", reason: "" };
  const set = { id: "a", title: "Volver", days: [day, day, day], done: [1, 3] };
  expect([nextDay(set), isRead(set), progress(set)]).toEqual([2, false, "2 de 3 días"]);
  const all = { ...set, done: [1, 2, 3] };
  expect([nextDay(all), isRead(all), progress(all)]).toEqual([undefined, true, "3 días hechos"]);
});
