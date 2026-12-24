import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export const dataDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.VERSO_DATA_DIR || ".data");
export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

/** Lee un valor generado en este equipo o lo crea la primera vez. */
export function localValue(name: string, create: () => string) {
  const file = path.join(/*turbopackIgnore: true*/ dataDir(), name);
  if (existsSync(file)) return readFileSync(file, "utf8");
  mkdirSync(dataDir(), { recursive: true });
  const value = create();
  writeFileSync(file, value, { mode: 0o600 });
  return value;
}

export function authSecret() {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  // Con base de datos externa hay un despliegue real: el secreto debe ser explícito.
  if (process.env.DATABASE_URL && process.env.NODE_ENV === "production") {
    throw new Error("Falta BETTER_AUTH_SECRET");
  }
  return localValue("auth-secret", () => randomBytes(32).toString("hex"));
}
