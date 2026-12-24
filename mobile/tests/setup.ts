import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Metro resuelve "require" en los libros de la Biblia; en Node hay que dárselo.
globalThis.require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/data/bible/index.ts"));
