import { z } from "zod";
import { readNotice, refreshApple } from "@/lib/apple";
import { appleConfig } from "@/lib/billing";

/** Avisos de App Store Server (versión 2). El aviso solo dice qué suscripción mirar: el estado se pide a Apple. */
export async function POST(request: Request) {
  if (!appleConfig()) return new Response("Apple no está configurado", { status: 503 });
  const body = z.object({ signedPayload: z.string() }).safeParse(await request.json().catch(() => null));
  const notice = body.success ? await readNotice(body.data.signedPayload) : null;
  if (!notice) return new Response("Firma no válida", { status: 400 });
  // Si falla, responde 500 y Apple lo vuelve a intentar.
  if (notice.purchase) await refreshApple(notice.purchase);
  return Response.json({ received: true });
}
