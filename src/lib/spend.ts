import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { aiSpend, type SpendKind } from "@/db/schema";
import { localDate } from "./dates";
import type { Usage } from "./openrouter";

type Who = { userId: string; timeZone: string };

/** Anota lo que gasta una petición a la IA. Un fallo al anotarlo no deja a nadie sin respuesta. */
export const track = (p: Who, kind: SpendKind) => async (usage: Usage) => {
  try {
    await getDb().insert(aiSpend).values({
      userId: p.userId, date: localDate(p.timeZone), kind,
      requests: 1, inputTokens: usage.input, outputTokens: usage.output, cost: usage.cost,
    }).onConflictDoUpdate({
      target: [aiSpend.userId, aiSpend.date, aiSpend.kind],
      set: {
        requests: sql`${aiSpend.requests} + 1`,
        inputTokens: sql`${aiSpend.inputTokens} + ${usage.input}`,
        outputTokens: sql`${aiSpend.outputTokens} + ${usage.output}`,
        cost: sql`${aiSpend.cost} + ${usage.cost}`,
      },
    });
  } catch (error) {
    console.error("Gasto de IA sin anotar:", error instanceof Error ? error.message : error);
  }
};

export async function requestsToday(p: Who, kind: SpendKind) {
  const [row] = await getDb().select({ requests: aiSpend.requests }).from(aiSpend)
    .where(and(eq(aiSpend.userId, p.userId), eq(aiSpend.date, localDate(p.timeZone)), eq(aiSpend.kind, kind)));
  return row?.requests ?? 0;
}
