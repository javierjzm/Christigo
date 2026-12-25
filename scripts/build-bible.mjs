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

// "Salmo de David. JEHOVÁ es mi pastor" -> título "Salmo de David." y texto "Jehová es mi pastor".
function clean(book, chapter, verse, raw) {
  let text = raw.replace(/[[\]]/g, "").replace(/\s+/g, " ").trim();
  if (book === "PSA" && chapter === 119 && verse % 8 === 1) text = text.replace(/^[A-ZÁÉÍÓÚÑ]+\. /, "");
  if (verse !== 1) return text;
  // "Y LLAMÓ Jehová" -> "Y llamó Jehová"; los nombres propios conservan la mayúscula.
  text = text.replace(/^(\p{Lu}\p{Ll}*) (\p{Lu}{2,})(?!\p{L})/u, (_, first, word) => `${first} ${properCase(word)}`);
  const m = /[¡¿]*(?<![\p{L}])([\p{Lu}]{2,}|[\p{Lu}](?= [\p{Ll}]))(?![\p{L}])/u.exec(text);
  if (!m) return text;
  if (book === "PSA" && m.index > 0) titles[chapter] = text.slice(0, m.index).trim();
  else if (m.index > 0) return text;
  const start = m[0].replace(m[1], m[1][0] + m[1].slice(1).toLowerCase());
  return start + text.slice(m.index + m[0].length);
}

for (const line of source.split(/\r?\n/)) {
  const m = /^(\S{3}) (\d+):(\d+) ?(.*)$/.exec(line.replace(/^\uFEFF/, ""));
  if (!m) continue;
  const [, book, chapter, verse, text] = m;
  const chapters = (books[book] ??= []);
  (chapters[chapter - 1] ??= [])[verse - 1] = clean(book, Number(chapter), Number(verse), text);
  count++;
}
writeFileSync("data/rv1909.json", modern(JSON.stringify({ books, titles })));
console.log(Object.keys(books).join(" "), count);
