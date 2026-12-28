// Copia en la app lo que comparte con el servidor: temas, planes, preguntas, libros y texto bíblico.
// Uso: npm run sync (en mobile/). "npm run sync -- --check" falla si algo ha quedado desfasado.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const mobile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(mobile, "..");
const out = path.join(mobile, "src/data");
const check = process.argv.includes("--check");
const NOTICE = "// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.\n";

const files = new Map();
for (const name of ["books", "topics", "journey", "plans", "quiz", "questions", "debates", "talks", "danger", "contact", "library"]) {
  files.set(`${name}.ts`, NOTICE + readFileSync(path.join(root, `src/content/${name}.ts`), "utf8").replaceAll("\r\n", "\n"));
}

const { books, titles } = JSON.parse(readFileSync(path.join(root, "data/rv1909.json"), "utf8"));
const codes = Object.keys(books);
for (const code of codes) files.set(`bible/${code}.json`, JSON.stringify(books[code]));
files.set("bible/titles.json", JSON.stringify(titles));
// Cada libro se carga al abrirlo: leer 4 MB al arrancar retrasaría la app.
files.set("bible/index.ts", `${NOTICE}export const CHAPTERS: Record<string, number> = ${JSON.stringify(
  Object.fromEntries(codes.map((c) => [c, books[c].length])),
)};

export const LOADERS: Record<string, () => string[][]> = {
${codes.map((c) => `  "${c}": () => require("./${c}.json"),`).join("\n")}
};
`);

let stale = 0;
for (const [name, content] of files) {
  const file = path.join(out, name);
  let current;
  try { current = readFileSync(file, "utf8").replaceAll("\r\n", "\n"); } catch {}
  if (current === content) continue;
  stale++;
  if (check) { console.error(`Desfasado: ${name}`); continue; }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}
console.log(stale ? `${stale} archivos ${check ? "desfasados" : "actualizados"}` : "Todo al día");
if (check && stale) process.exit(1);
