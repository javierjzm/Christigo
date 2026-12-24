import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Vitest es el de la carpeta raíz. Aquí se prueba la lógica que no depende del teléfono.
export default defineConfig({
  root,
  resolve: { alias: { "@": path.join(root, "src") } },
  test: { include: ["tests/**/*.test.ts"], setupFiles: ["tests/setup.ts"] },
});
