import { z } from "zod";
import { ApiError, apiFailure, apiMember, requireToken } from "@/lib/api";
import { getPassage } from "@/lib/bible";
import { chat, MAX_MESSAGE_LENGTH } from "@/lib/chat";
import { AnswersInput } from "@/lib/member";
import { aiAvailable } from "@/lib/openrouter";

const Input = z.object({
  text: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  conversationId: z.uuid().optional(),
  ref: z.string().refine((ref) => getPassage(ref).length > 0).optional(),
  /** Respuesta ya escrita que acaba de leer: de ella puede ir la pregunta. */
  about: z.string().max(40).optional(),
  /** Respuestas que la persona no ha querido guardar: sirven para este mensaje y no se anotan. */
  answers: AnswersInput.optional(),
});

/** Respuesta en directo: un objeto JSON por línea. */
export async function POST(request: Request) {
  try {
    requireToken(request);
    const { profile, premium } = await apiMember(request);
    if (!premium) throw new ApiError(403, "premium");
    if (!profile.chatConsentAt) throw new ApiError(403, "consent");
    if (!aiAvailable()) throw new ApiError(503, "unavailable");
    const input = Input.parse(await request.json());

    const stop = new AbortController();
    request.signal.addEventListener("abort", () => stop.abort(), { once: true });
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of chat(profile, input, stop.signal)) {
            // Si han cerrado la conexión se sigue el bucle, para que guarde lo recibido.
            if (!stop.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          }
        } catch (error) {
          console.error("Error en la conversación", error);
          if (!stop.signal.aborted) controller.enqueue(encoder.encode('{"type":"error","code":"unavailable"}\n'));
        }
        if (!stop.signal.aborted) controller.close();
      },
      cancel: () => stop.abort(),
    });
    return new Response(body, {
      headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
    });
  } catch (error) {
    return apiFailure(error);
  }
}
