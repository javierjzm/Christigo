import { parseRef } from "./bible";

/** Pintura en dominio público. "focus" es la parte que no debe perderse al recortar, en tanto por ciento. */
type Painting = { credit: string; width: number; height: number; focus: [number, number] };

export const ART = {
  babel: { credit: "Pieter Bruegel el Viejo, 1563", width: 1280, height: 937, focus: [45, 40] },
  belen: { credit: "Geertgen tot Sint Jans, hacia 1490", width: 1280, height: 1239, focus: [62, 53] },
  caminante: { credit: "Caspar David Friedrich, hacia 1817", width: 1093, height: 1400, focus: [50, 32] },
  daniel: { credit: "Peter Paul Rubens, hacia 1615", width: 1280, height: 866, focus: [70, 25] },
  elias: { credit: "Washington Allston, 1818", width: 1280, height: 859, focus: [50, 50] },
  espigas: { credit: "Jean-François Millet, 1857", width: 1280, height: 958, focus: [48, 55] },
  ester: { credit: "Ernest Normand, 1888", width: 1280, height: 829, focus: [25, 15] },
  estrellas: { credit: "Vincent van Gogh, 1888", width: 1280, height: 992, focus: [50, 50] },
  hijo: { credit: "Rembrandt, hacia 1668", width: 1073, height: 1400, focus: [22, 27] },
  isaias: { credit: "Miguel Ángel, Capilla Sixtina", width: 772, height: 1170, focus: [60, 7] },
  jacob: { credit: "José de Ribera, 1639", width: 1280, height: 964, focus: [68, 55] },
  jeremias: { credit: "Rembrandt, 1630", width: 1101, height: 1400, focus: [58, 40] },
  job: { credit: "Iliá Repin, 1869", width: 1280, height: 912, focus: [40, 62] },
  jonas: { credit: "Pieter Lastman, 1621", width: 1280, height: 867, focus: [48, 50] },
  lavatorio: { credit: "Ford Madox Brown, 1852-1856", width: 1280, height: 1129, focus: [45, 12] },
  lirios: { credit: "Vincent van Gogh, 1889", width: 1280, height: 978, focus: [50, 50] },
  mar: { credit: "Caspar David Friedrich, 1808-1810", width: 1280, height: 814, focus: [50, 50] },
  marrojo: { credit: "Iván Aivazovski, 1891", width: 1000, height: 556, focus: [66, 52] },
  noemi: { credit: "William Blake, 1795", width: 898, height: 639, focus: [15, 30] },
  ola: { credit: "Iván Aivazovski, 1850", width: 1280, height: 860, focus: [45, 60] },
  pablo: { credit: "Valentin de Boulogne, hacia 1618-1620", width: 1280, height: 942, focus: [52, 30] },
  paloma: { credit: "John Everett Millais, 1851", width: 1173, height: 1400, focus: [45, 8] },
  rut: { credit: "Julius Schnorr von Carolsfeld, 1828", width: 1280, height: 1081, focus: [70, 28] },
  samaritano: { credit: "Vincent van Gogh, 1890", width: 1134, height: 1400, focus: [40, 22] },
  tempestad: { credit: "Rembrandt, 1633", width: 1126, height: 1400, focus: [50, 58] },
  trigal: { credit: "Vincent van Gogh, 1890", width: 1280, height: 609, focus: [50, 50] },
  zarza: { credit: "Domenico Fetti y taller, siglo XVII", width: 1035, height: 1400, focus: [48, 5] },
} satisfies Record<string, Painting>;

export type ArtId = keyof typeof ART;

export const TOPIC_ART: Record<string, ArtId> = {
  calma: "pablo", paciencia: "mar", gratitud: "espigas", perdon: "hijo",
  esperanza: "jeremias", familia: "noemi", consuelo: "ola", decisiones: "caminante",
};
/** El cuadro de cada etapa del viaje. */
export const STAGE_ART: Record<string, ArtId> = {
  creacion: "ola", noe: "paloma", babel: "babel", abraham: "estrellas", jacob: "jacob", jose: "espigas",
  moises: "zarza", desierto: "marrojo", jerico: "babel",
  "historia-rut": "rut", david: "trigal", elias: "elias", ester: "ester", jeremias: "jeremias", daniel: "daniel", jonas: "jonas",
  salmos: "estrellas", proverbios: "caminante", eclesiastes: "mar", job: "job",
  nacimiento: "belen", monte: "lirios", milagros: "tempestad", parabolas: "samaritano", pasion: "lavatorio",
  pedro: "ola", hechos: "babel", cartas: "pablo",
};

/** Escenas con cuadro propio: libro, capítulo y cuadros. */
const SCENES: [string, number, ArtId[]][] = [
  ["GEN", 11, ["babel"]], ["DAN", 6, ["daniel"]], ["LUK", 15, ["hijo", "trigal"]], ["LUK", 10, ["samaritano"]],
  ["MAT", 6, ["lirios", "trigal"]], ["MAT", 8, ["tempestad", "ola"]], ["MAR", 4, ["trigal", "tempestad"]], ["LUK", 8, ["trigal", "tempestad"]],
  ["MAT", 13, ["trigal", "espigas"]], ["JON", 1, ["mar", "ola", "tempestad", "jonas"]], ["JON", 2, ["ola", "jonas"]],
  ["JON", 3, ["babel"]], ["JON", 4, ["trigal", "espigas"]],
  ["RUT", 1, ["trigal", "noemi", "rut"]], ["RUT", 2, ["espigas", "rut", "trigal"]], ["RUT", 3, ["espigas", "trigal"]], ["RUT", 4, ["rut", "noemi"]],
  ["GEN", 8, ["paloma", "ola"]], ["GEN", 28, ["jacob", "estrellas"]], ["EXO", 3, ["zarza"]], ["EXO", 14, ["marrojo", "ola"]],
  ["1KI", 17, ["elias", "trigal"]], ["1KI", 19, ["elias", "ola"]], ["EST", 7, ["ester"]], ["JOB", 2, ["job"]],
  ["LUK", 2, ["belen", "estrellas"]], ["JOH", 13, ["lavatorio"]],
];
/** Los paisajes sirven para cualquier texto sin ilustrar algo que no dice. */
const LANDSCAPES: ArtId[] = ["mar", "trigal", "ola", "estrellas", "espigas", "lirios"];
const BOOK_ART: Record<string, ArtId> = { ISA: "isaias", JER: "jeremias", LAM: "jeremias", DAN: "daniel", JON: "jonas", RUT: "rut", GEN: "babel", LUK: "hijo", MAT: "lirios", PSA: "estrellas", EXO: "marrojo", EST: "ester", JOB: "job", ROM: "pablo", "1CO": "pablo", "2CO": "pablo" };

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
