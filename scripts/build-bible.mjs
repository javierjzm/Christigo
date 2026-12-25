// Convierte el texto VPL de eBible.org (Reina-Valera 1909, dominio público) en data/rv1909.json, con la ortografía actualizada.
// Uso: node scripts/build-bible.mjs ruta/spaRV1909_vpl.txt
import { readFileSync, writeFileSync } from "node:fs";
import { modern } from "./ortografia.mjs";

const books = {};
const titles = {}; // encabezados de los salmos, que el original une al versículo 1
let count = 0;

const source = readFileSync(process.argv[2], "utf8");
const frequency = new Map();
for (const [word] of source.matchAll(/\p{L}+/gu)) frequency.set(word, (frequency.get(word) ?? 0) + 1);

function properCase(word) {
  const lower = word.toLowerCase();
  const capital = word[0] + lower.slice(1);
  return (frequency.get(capital) ?? 0) > (frequency.get(lower) ?? 0) ? capital : lower;
}

/** Erratas de la edición digital, no de la traducción: letras cambiadas, perdidas o de más. */
const TYPOS = {
  "GEN 11:6": ["han pensando", "han pensado"], "EXO 20:21": ["osbcuridad", "obscuridad"], "DEU 31:29": ["aparteréis", "apartaréis"],
  "JOS 16:1": ["del los hijos", "de los hijos"], "1SA 28:10": ["Entoces", "Entonces"], "1KI 19:1": ["achab", "Achab"], "1CH 2:39": ["engedró", "engendró"],
  "JOB 32:2": ["Bucita,,", "Bucita,"], "PSA 66:19": ["antendió", "atendió"], "PSA 69:15": ["suerba", "sorba"], "PSA 94:6": ["extanjero", "extranjero"],
  "PSA 119:120": ["extremecido", "estremecido"], "PRO 11:7": ["espectativa", "expectativa"], "ISA 25:2": ["reedeficada", "reedificada"],
  "ISA 31:8": ["cuhillo", "cuchillo"], "ISA 42:23": ["porvernir", "porvenir"], "LAM 3:11": ["depedazóme", "despedazóme"],
  "NAH 1:10": ["entretegidas", "entretejidas"], "MAT 14:13": ["descierto", "desierto"], "ROM 13:13": ["pedencias", "pendencias"],
};
const pending = new Set(Object.keys(TYPOS));
function fix(ref, text) {
  const typo = TYPOS[ref];
  if (!typo) return text;
  if (!text.includes(typo[0])) throw new Error(`Ya no está la errata de ${ref}`);
  pending.delete(ref);
  return text.replace(typo[0], typo[1]);
}

/** "LA SEGUNDA suerte" -> "La segunda suerte"; "Y LLAMÓ Jehová" -> "Y llamó Jehová". Los nombres propios conservan la mayúscula. */
const calm = (text) => text
  .replace(/^([¡¿]*)(\p{Lu}+)( )(\p{Lu}{2,})(?!\p{L})/u, (_, open, first, space, word) => open + first[0] + first.slice(1).toLowerCase() + space + properCase(word))
  .replace(/^([¡¿]*)(\p{Lu}{2,})(?!\p{L})/u, (_, open, word) => open + word[0] + word.slice(1).toLowerCase());

// Los capítulos empiezan en mayúsculas. En los salmos, lo de antes es el encabezado:
// "Salmo de David. JEHOVÁ es mi pastor" -> título "Salmo de David." y texto "Jehová es mi pastor".
function clean(book, chapter, verse, raw) {
  let text = raw.replace(/[[\]]/g, "").replace(/\s+/g, " ").trim();
  // La letra hebrea que abre cada estrofa.
  if (book === "PSA" && chapter === 119 && verse % 8 === 1) text = text.replace(/^[A-ZÁÉÍÓÚÑ]+\.? (?=[¡¿]*\p{Lu})/u, "");
  if (verse !== 1) return text;
  const start = /(?<!\p{L})(?:[¡¿]*\p{Lu} )?[¡¿]*\p{Lu}{2,}(?!\p{L})/u.exec(text)?.index ?? 0;
  if (start === 0) return calm(text);
  const before = text.slice(0, start).trim();
  if (book === "PSA") { titles[chapter] = before; return calm(text.slice(start)); }
  // Solo si abre una frase: "JEHOVÁ" o "YO SOY" en medio van así en el original.
  return /[.:]$/.test(before) && book === "PRO" ? `${before} ${calm(text.slice(start))}` : text;
}

for (const line of source.split(/\r?\n/)) {
  const m = /^(\S{3}) (\d+):(\d+) ?(.*)$/.exec(line.replace(/^\uFEFF/, ""));
  if (!m) continue;
  const [, book, chapter, verse, text] = m;
  const chapters = (books[book] ??= []);
  (chapters[chapter - 1] ??= [])[verse - 1] = fix(`${book} ${chapter}:${verse}`, clean(book, Number(chapter), Number(verse), text));
  count++;
}
if (pending.size) throw new Error(`Erratas sin aplicar: ${[...pending].join(", ")}`);
writeFileSync("data/rv1909.json", modern(JSON.stringify({ books, titles })));
console.log(Object.keys(books).join(" "), count);
