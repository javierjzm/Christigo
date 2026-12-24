// VS Code en Windows abre la carpeta como "c:\" y Vitest necesita "C:\" para no cargarse dos veces.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";

const cwd = realpathSync.native(process.cwd());
const { status } = spawnSync(process.execPath, [path.join(cwd, "node_modules/vitest/vitest.mjs"), "run", ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(status ?? 1);
