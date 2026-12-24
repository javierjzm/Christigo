import { parseRef } from "./bible";

/** Pintura en dominio público. "focus" es la parte que no debe perderse al recortar, en tanto por ciento. */
type Painting = { credit: string; width: number; height: number; focus: [number, number] };

export const ART = {
  babel: { credit: "Pieter Bruegel el Viejo, 1563", width: 1280, height: 937, focus: [45, 40] },
  caminante: { credit: "Caspar David Friedrich, hacia 1817", width: 1093, height: 1400, focus: [50, 32] },
  daniel: { credit: "Peter Paul Rubens, hacia 1615", width: 1280, height: 866, focus: [70, 25] },
  espigas: { credit: "Jean-François Millet, 1857", width: 1280, height: 958, focus: [48, 55] },
  estrellas: { credit: "Vincent van Gogh, 1888", width: 1280, height: 992, focus: [50, 50] },
  hijo: { credit: "Rembrandt, hacia 1668", width: 1073, height: 1400, focus: [22, 27] },
  isaias: { credit: "Miguel Ángel, Capilla Sixtina", width: 772, height: 1170, focus: [60, 7] },
  jeremias: { credit: "Rembrandt, 1630", width: 1101, height: 1400, focus: [58, 40] },
  jonas: { credit: "Pieter Lastman, 1621", width: 1280, height: 867, focus: [48, 50] },
  lirios: { credit: "Vincent van Gogh, 1889", width: 1280, height: 978, focus: [50, 50] },
  mar: { credit: "Caspar David Friedrich, 1808-1810", width: 1280, height: 814, focus: [50, 50] },
  noemi: { credit: "William Blake, 1795", width: 898, height: 639, focus: [15, 30] },
  ola: { credit: "Iván Aivazovski, 1850", width: 1280, height: 860, focus: [45, 60] },
  rut: { credit: "Julius Schnorr von Carolsfeld, 1828", width: 1280, height: 1081, focus: [70, 28] },
  samaritano: { credit: "Vincent van Gogh, 1890", width: 1134, height: 1400, focus: [40, 22] },
  tempestad: { credit: "Rembrandt, 1633", width: 1126, height: 1400, focus: [50, 58] },
  trigal: { credit: "Vincent van Gogh, 1890", width: 1280, height: 609, focus: [50, 50] },
} satisfies Record<string, Painting>;

export type ArtId = keyof typeof ART;

export const TOPIC_ART: Record<string, ArtId> = {
  calma: "isaias", paciencia: "mar", gratitud: "espigas", perdon: "hijo",
  esperanza: "jeremias", familia: "noemi", consuelo: "ola", decisiones: "caminante",
};
export const PLAN_ART: Record<string, ArtId> = {
  salmos: "estrellas", monte: "lirios", palabras: "trigal", rut: "espigas", parabolas: "samaritano",
};

/** Escenas con cuadro propio: libro, capítulo y cuadros. */
const SCENES: [string, number, ArtId[]][] = [
  ["GEN", 11, ["babel"]], ["DAN", 6, ["daniel"]], ["LUK", 15, ["hijo", "trigal"]], ["LUK", 10, ["samaritano"]],
  ["MAT", 6, ["lirios", "trigal"]], ["MAT", 8, ["tempestad", "ola"]], ["MAR", 4, ["trigal", "tempestad"]], ["LUK", 8, ["trigal", "tempestad"]],
  ["MAT", 13, ["trigal", "espigas"]], ["JON", 1, ["mar", "ola", "tempestad", "jonas"]], ["JON", 2, ["ola", "jonas"]],
  ["JON", 3, ["babel"]], ["JON", 4, ["trigal", "espigas"]],
  ["RUT", 1, ["trigal", "noemi", "rut"]], ["RUT", 2, ["espigas", "rut", "trigal"]], ["RUT", 3, ["espigas", "trigal"]], ["RUT", 4, ["rut", "noemi"]],
];
/** Los paisajes sirven para cualquier texto sin ilustrar algo que no dice. */
const LANDSCAPES: ArtId[] = ["mar", "trigal", "ola", "estrellas", "espigas", "lirios"];
const BOOK_ART: Record<string, ArtId> = { ISA: "isaias", JER: "jeremias", LAM: "jeremias", DAN: "daniel", JON: "jonas", RUT: "rut", GEN: "babel", LUK: "hijo", MAT: "lirios", PSA: "estrellas" };

/** Número estable para repartir los cuadros sin azar: el mismo capítulo tiene siempre los suyos. */
export const seedOf = (text: string) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

export function artOfChapter(book: string, chapter: number): ArtId[] {
  const scene = SCENES.find(([b, c]) => b === book && c === chapter);
  if (scene) return scene[2];
  const at = (seedOf(book) + chapter) % LANDSCAPES.length;
  const rest = [LANDSCAPES[at], LANDSCAPES[(at + 1) % LANDSCAPES.length], LANDSCAPES[(at + 3) % LANDSCAPES.length]];
  return book === "ISA" || book === "JER" || book === "LAM" ? [BOOK_ART[book], ...rest] : rest;
}

export const artOfBook = (book: string): ArtId => BOOK_ART[book] ?? LANDSCAPES[seedOf(book) % LANDSCAPES.length];

/** Rut y Noemí en su despedida; Jonás huyendo por mar: el versículo manda sobre el capítulo. */
const VERSES: Record<string, ArtId> = { "RUT 1:16": "noemi", "JON 1:3": "ola", "JON 1:4": "tempestad", "JON 4:2": "jonas", "LUK 15:20": "hijo", "ISA 41:10": "isaias", "LAM 3:22": "jeremias", "MAR 14:33": "jeremias" };

/** El primer pasaje de un tema lleva su cuadro. Los demás, el suyo, para que no se repitan seguidos. */
export function artOfTopic(id: string, index: number, ref: string): ArtId {
  const art = index === 0 ? TOPIC_ART[id] : artOf(ref);
  return index > 0 && art === TOPIC_ART[id] ? LANDSCAPES[seedOf(ref) % LANDSCAPES.length] : art;
}

export function artOf(ref: string): ArtId {
  const r = parseRef(ref);
  if (!r) return "mar";
  return VERSES[`${r.book} ${r.chapter}:${r.from}`] ?? artOfChapter(r.book, r.chapter)[r.from % artOfChapter(r.book, r.chapter).length];
}
