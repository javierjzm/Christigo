import { z } from "zod";
import type { Answers } from "@/data/quiz";
import { request, ServerError } from "./server";

const ChatEvent = z.discriminatedUnion("type", [
  z.object({ type: z.literal("start"), conversationId: z.string() }),
  z.object({ type: z.literal("delta"), text: z.string() }),
  z.object({ type: z.literal("done"), conversationId: z.string(), messageId: z.string(), left: z.number() }),
  z.object({ type: z.literal("memory"), text: z.string() }),
  z.object({ type: z.literal("error"), code: z.string() }),
]);
type Input = { text: string; conversationId?: string; ref?: string; about?: string; answers?: Answers };

/** Lee la respuesta en directo: un objeto JSON por línea. */
export async function* chatStream(body: Input, signal: AbortSignal): AsyncGenerator<z.infer<typeof ChatEvent>> {
  const response = await request("/api/v1/chat", { method: "POST", body, signal });
  if (!response.body) throw new ServerError("unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  for (;;) {
    const { done, value } = await reader.read();
    pending += done ? "" : decoder.decode(value, { stream: true });
    const lines = pending.split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) if (line) yield ChatEvent.parse(JSON.parse(line));
    if (done) return;
  }
}
