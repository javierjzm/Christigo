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

const USAGE = { prompt_tokens: 1000, completion_tokens: 100, cost: 0.0002 };

/** Respuestas sin directo, según lo que se pide. En un mensaje, RECUERDA(frase) decide qué se recuerda. */
const REPLIES = {
  nota: () => ({ choice: 1, reflection: "Nota de prueba escrita por la IA.", question: "¿Qué te llama la atención?" }),
  recuerdo: (text) => ({ recuerdo: /RECUERDA\((.+?)\)/.exec(text)?.[1] ?? "", sustituye: Number(/SUSTITUYE\((\d+)\)/.exec(text)?.[1] ?? 0) }),
  lecturas: (text) => text.includes("PELIGRO") ? { peligro: true, title: "", readings: [] } : {
    peligro: false,
    title: text.includes("INVENTA") ? "Nada existe" : "Volver a empezar",
    readings: [
      { ref: "JON 9:1-4", title: "Un capítulo inventado", reason: "No existe." },
      { ref: "PSA 119:1-176", title: "El salmo más largo", reason: "Demasiado para un día." },
      { ref: "2SA 12:15-23", title: "Un castigo", reason: "Existe, pero no se propone a nadie." },
      ...(text.includes("INVENTA") ? [] : [
        { ref: "RUT 1:14-18", title: "Rut no se marcha", reason: "Dos mujeres lo han perdido casi todo y deciden seguir juntas." },
        { ref: "RUT 1:1-5", title: "El mismo capítulo", reason: "Repite capítulo." },
        { ref: "PSA 23:1-6", title: "El pastor y el valle", reason: "El salmo dice «Jehová es mi pastor»." },
        { ref: "1KI 19:4-8", title: "Elías duerme y come", reason: "Un profeta agotado descansa antes de seguir." },
        { ref: "LUK 24:13-32", title: "Camino de Emaús", reason: "Dos amigos desanimados hablan con alguien por el camino." },
        { ref: "ECC 3:1-8", title: "Un tiempo para cada cosa", reason: "Un poema sobre los cambios de la vida." },
        { ref: "MAT 6:25-34", title: "Las aves y los lirios", reason: "Jesús habla de las preocupaciones de cada día." },
        { ref: "GEN 12:1-5", title: "Abraham se va", reason: "Alguien deja su casa sin saber bien adónde va." },
        { ref: "PSA 121:1-8", title: "Mirar a los montes", reason: "Una canción de quien va de viaje." },
      ]),
    ],
  },
};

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
      const content = JSON.stringify(REPLIES[body.response_format?.json_schema.name ?? "nota"](last));
      if (delay) await new Promise((r) => setTimeout(r, 1500));
      return response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ choices: [{ message: { content } }], usage: USAGE }));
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
    response.write(`data: ${JSON.stringify({ choices: [], usage: USAGE })}\n\n`);
    response.end("data: [DONE]\n\n");
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 4010);
  fakeOpenRouter({ delay: 40 }).listen(port, "127.0.0.1", () => console.log(`OpenRouter de prueba en http://localhost:${port}`));
}
