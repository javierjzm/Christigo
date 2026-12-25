import { z } from "zod";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type Usage = { input: number; output: number; cost: number };
type Options = {
  model: string;
  effort: string;
  maxPrice: { prompt: number; completion: number };
  messages: ChatMessage[];
  maxTokens: number;
  signal?: AbortSignal;
  schema?: { name: string; schema: object };
  /** Recibe lo que ha gastado la petición. Si se corta a mitad, OpenRouter no lo dice. */
  onUsage?: (usage: Usage) => Promise<void>;
};

export const aiAvailable = () => Boolean(process.env.OPENROUTER_API_KEY);

const baseUrl = () => (process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");

async function request(o: Options, stream: boolean) {
  const response = await fetch(`${baseUrl()}/chat/completions`, {
    method: "POST",
    signal: o.signal,
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: o.model,
      messages: o.messages,
      max_tokens: o.maxTokens,
      stream,
      reasoning: { effort: o.effort, exclude: true },
      // Las conversaciones pueden revelar creencias: solo proveedores que no las guardan, y de esos el más barato.
      provider: { zdr: true, data_collection: "deny", sort: "price", max_price: o.maxPrice },
      ...(o.schema && { response_format: { type: "json_schema", json_schema: { ...o.schema, strict: true } } }),
    }),
  });
  if (!response.ok) throw new Error(`OpenRouter ${response.status}: ${(await response.text()).slice(0, 300)}`);
  return response;
}

const UsageData = z.object({
  prompt_tokens: z.number().default(0), completion_tokens: z.number().default(0), cost: z.number().nullish(),
});
const report = async (o: Options, usage: z.infer<typeof UsageData> | null | undefined) => {
  if (usage) await o.onUsage?.({ input: usage.prompt_tokens, output: usage.completion_tokens, cost: usage.cost ?? 0 });
};

const Completion = z.object({
  usage: UsageData.nullish(),
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }) })).min(1),
});

export async function complete(options: Options) {
  const body = Completion.parse(await (await request(options, false)).json());
  await report(options, body.usage);
  return body.choices[0].message.content ?? "";
}

const Chunk = z.object({
  usage: UsageData.nullish(),
  error: z.object({ message: z.string() }).optional(),
  choices: z.array(z.object({
    delta: z.object({ content: z.string().nullish() }).optional(),
    finish_reason: z.string().nullish(),
  })).default([]),
});

/** Va entregando el texto según llega. Lanza un error si el proveedor falla a mitad. */
export async function* streamText(options: Options): AsyncGenerator<string> {
  const response = await request(options, true);
  if (!response.body) throw new Error("OpenRouter no devolvió contenido");
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const bytes of response.body as unknown as AsyncIterable<Uint8Array>) {
    buffer += decoder.decode(bytes, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      // Las líneas que empiezan por ":" solo mantienen viva la conexión.
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      const chunk = Chunk.parse(JSON.parse(data));
      const choice = chunk.choices[0];
      await report(options, chunk.usage);
      if (chunk.error || choice?.finish_reason === "error") throw new Error(chunk.error?.message ?? "Respuesta interrumpida");
      if (choice?.delta?.content) yield choice.delta.content;
    }
  }
}
