// OpenRouter de mentira para tests y para diseñar sin gastar. Uso: node scripts/fake-openrouter.mjs [puerto]
// y OPENROUTER_BASE_URL=http://localhost:4010 OPENROUTER_API_KEY=prueba en el servidor.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

export const ANSWER = `Tiene sentido que la cabeza vaya más rápido que el día. Jesús habla de esto justo después de mencionar la comida y el vestido, así que no lo plantea como algo raro.

[[MAT 6:34]]
No dice que el mañana no importe. Dice que hoy ya tiene bastante.

[[PSA 56:3]]
El salmo pone el miedo y la confianza en la misma frase.

Dónde no hay acuerdo: algunos leen este pasaje como un consejo práctico y otros como una promesa.

¿Hay algo de lo que te preocupa que se pueda dejar para mañana sin que pase nada?`;

/** @param {{ delay?: number, requests?: any[] }} [options] */
export function fakeOpenRouter({ delay = 0, requests = [] } = {}) {
  return createServer(async (request, response) => {
    let raw = "";
    for await (const part of request) raw += part;
    const body = JSON.parse(raw);
    requests.push(body);
    const last = body.messages.at(-1).content;
    if (last.includes("FALLO")) return response.writeHead(502).end("sin proveedor");
    if (!body.stream) {
      const content = JSON.stringify({ choice: 1, reflection: "Nota de prueba escrita por la IA.", question: "¿Qué te llama la atención?" });
      return response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ choices: [{ message: { content } }] }));
    }
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    response.write(": OPENROUTER PROCESSING\n\n");
    const pieces = ANSWER.match(/\s*\S+/g);
    for (const [i, content] of pieces.entries()) {
      if (response.destroyed) return;
      if (last.includes("CORTE") && i === 5) {
        response.write(`data: ${JSON.stringify({ error: { message: "corte" }, choices: [{ delta: { content: "" }, finish_reason: "error" }] })}\n\n`);
        return response.end();
      }
      response.write(`data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`);
      if (delay) await new Promise((r) => setTimeout(r, delay));
    }
    response.end("data: [DONE]\n\n");
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 4010);
  fakeOpenRouter({ delay: 40 }).listen(port, "127.0.0.1", () => console.log(`OpenRouter de prueba en http://localhost:${port}`));
}
