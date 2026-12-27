import { expect, test } from "vitest";
import { DEBATES } from "@/content/debates";
import { QUESTIONS } from "@/content/questions";
import { getPassage } from "@/lib/bible";
import { background, pickDebates } from "@/lib/debates";

test("cada ficha está completa y cita pasajes que existen", () => {
  expect(new Set([...DEBATES, ...QUESTIONS].map((d) => d.id)).size).toBe(DEBATES.length + QUESTIONS.length);
  for (const d of DEBATES) {
    for (const part of [d.summary, d.objection, d.reply, d.open]) expect(part.length, d.id).toBeGreaterThan(60);
    expect(d.reasons.length, d.id).toBeGreaterThanOrEqual(2);
    expect(d.links.length, d.id).toBeGreaterThanOrEqual(2);
    expect(d.sources.length, d.id).toBeGreaterThanOrEqual(2);
    expect(d.links.filter((l) => !getPassage(l.ref).length), d.id).toEqual([]);
  }
});

test("la pregunta de cada ficha la escoge a ella", () => {
  expect(DEBATES.filter((d) => pickDebates(d.text)[0]?.id !== d.id).map((d) => d.id)).toEqual([]);
  // Y si se escribe un poco distinta.
  expect(DEBATES.filter((d) => !pickDebates(`${d.text.replace(/[¿?]/g, "").toUpperCase()} no lo entiendo`).includes(d)).map((d) => d.id)).toEqual([]);
});

test("entiende cómo pregunta la gente", () => {
  const cases: [string, string][] = [
    ["y como sabes que hay un dios??", "dios-existe"], ["Soy ateo, convénceme", "dios-existe"], ["Quién creó a Dios entonces", "origen"],
    ["si dios es bueno por que hay guerras", "mal"], ["Por qué mueren niños de cáncer", "mal"], ["¿Dónde estaba Dios en Auschwitz?", "mal"],
    ["la ciencia dice otra cosa", "ciencia"], ["venimos del mono o de Adán", "evolucion"], ["y los dinosaurios qué?", "genesis"],
    ["Rezo todas las noches y no me escucha", "oracion"], ["la religión es el opio del pueblo", "invento"], ["¿Jesús existió o es un mito?", "jesus-existio"],
    ["¿Jesús era Dios o solo un profeta?", "jesus-dios"], ["¿Cómo sabemos que Jesús resucitó?", "resurreccion"], ["Los evangelios se contradicen", "contradicciones"],
    ["mi hijo es gay, ¿qué dice la Biblia?", "homosexualidad"], ["Los curas pederastas me han hecho perder la fe", "iglesia"],
    ["¿Mi vecino musulmán se salva? ¿Y las otras religiones?", "religiones"], ["Tengo miedo al infierno", "infierno"], ["¿Qué pasa cuando morimos?", "muerte"],
    ["por qué san Pablo manda callar a las mujeres", "mujeres"], ["Dios mandó matar a los cananeos", "violencia"], ["por qué la Biblia permite la esclavitud", "esclavitud"],
  ];
  expect(cases.filter(([text, id]) => !pickDebates(text).some((d) => d.id === id))).toEqual([]);
});

test("no se mete donde no viene al caso", () => {
  for (const text of [
    "¿Quién era Rut?", "Hoy ha sido un día largo", "Mi padre murió en marzo", "¿Qué quiere decir «basta al día su afán»?", "¿Por qué huyó Jonás?",
    "Explícamelo más sencillo", "¿Qué pasa antes y después?", "¿Quién lo escribió y para quién?", "Tengo que decidir si cambio de trabajo", "Dame un salmo para dormir",
    "¿Cómo perdono a mi hermana?", "¿Qué significan el anillo y la ropa?",
  ]) expect(pickDebates(text).map((d) => d.id), text).toEqual([]);
  expect(pickDebates("Quiero quitarme la vida, ¿hay algo después de la muerte?")).toEqual([]);
});

test("como mucho van dos fichas, y siguen el hilo de la pregunta anterior", () => {
  const all = background({ text: "Si Dios existe y es bueno, ¿por qué hay guerras, infierno, esclavitud en la Biblia y ciencia?" });
  expect(all.match(/^Ficha:/gm)).toHaveLength(2);
  expect(all.length).toBeLessThan(5200);
  expect(background({ text: "No me convence", before: "¿Dios existe?" })).toContain("Ficha: ¿Dios existe?");
  expect(background({ text: "¿Quién era Rut?" })).toBe("");
  expect(background({ text: "No me convence", about: "dios-existe" })).toContain("No las repitas");
  expect(background({ text: "¿Y si no se arrepiente?", about: "perdonar" })).toContain("¿Perdonar es olvidar lo que pasó?");
  expect(background({ text: "Quiero morir", about: "muerte" })).toBe("");
});
