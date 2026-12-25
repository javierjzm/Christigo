import { mkdirSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { drizzle as drizzleLite } from "drizzle-orm/pglite";
import { migrate as migrateLite } from "drizzle-orm/pglite/migrator";
import { dataDir } from "@/lib/env";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
type Connection = { db: Db; ready: Promise<void> };

const migrationsFolder = path.join(process.cwd(), "drizzle");

export function connect(url = process.env.DATABASE_URL, dir?: string): Connection {
  if (url) {
    const db = drizzlePg(url, { schema });
    // Sin esto, reiniciar Postgres tira también la app. La siguiente consulta abre otra conexión.
    db.$client.on("error", (error) => console.error("Se ha cortado una conexión con la base de datos", error));
    return { db: db as unknown as Db, ready: migratePg(db, { migrationsFolder }) };
  }
  // Al compilar no se toca la base: abrirla a la vez que el servidor la estropea.
  if (process.env.NEXT_PHASE === "phase-production-build") dir ??= "memory://";
  if (!dir) {
    mkdirSync(dataDir(), { recursive: true });
    dir = path.join(/*turbopackIgnore: true*/ dataDir(), "db");
  }
  const db = drizzleLite(new PGlite(dir), { schema });
  return { db: db as unknown as Db, ready: migrateLite(db, { migrationsFolder }) };
}

// PGlite admite un solo proceso y una sola instancia: se comparte en globalThis
// para que sobreviva a las recargas de desarrollo.
const store = globalThis as unknown as { __versoDb?: Connection };

export function getDb(): Db {
  return (store.__versoDb ??= connect()).db;
}

export async function databaseReady() {
  getDb();
  await store.__versoDb!.ready;
}
