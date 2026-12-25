import { sql } from "drizzle-orm";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

/** Para saber si el servidor está vivo y llega a la base de datos. */
export async function GET() {
  try {
    await getDb().execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("La base de datos no responde", error);
    return Response.json({ ok: false }, { status: 503 });
  }
}
