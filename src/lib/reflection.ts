import { z } from "zod";
import type { Passage, Topic } from "@/content/topics";
import { aiModel } from "./ai-plans";
import { formatRef, getPassage } from "./bible";
import { complete, type Usage } from "./openrouter";

export type Reflection = {
  ref: string;
  reflection: string;
  question: string;
  source: "ai" | "guide";
};

const SYSTEM = `Escribes la nota que acompaña a un pasaje bíblico en Christigo, una app de lectura diaria en español.

Recibes un tema y varios pasajes con su contexto. Elige el que mejor encaje con el tema y escribe:
- reflection: entre 50 y 80 palabras, en español de España, de tú. Explica qué dice el pasaje en su contexto y qué puede aportar a un día corriente. Prosa sencilla, sin títulos ni listas.
- question: una sola pregunta abierta de menos de 20 palabras.
- choice: el número del pasaje elegido.

La persona solo ha elegido un tema de lectura, así que no supongas qué le pasa ni qué siente. No la culpes, no la asustes, no juzgues su fe y no hables en nombre de Dios. No prometas resultados. Quien lee puede ser de cualquier confesión o de ninguna, así que presenta el texto sin doctrina de una iglesia concreta. Cita solo palabras que aparezcan en el pasaje elegido y no menciones otros pasajes.`;

const Output = z.object({ choice: z.number().int(), reflection: z.string(), question: z.string() });

export function guideReflection(topic: Topic, passage: Passage, seed: number): Reflection {
  return {
    ref: passage.ref,
    reflection: passage.note,
    question: topic.questions[seed % topic.questions.length],
    source: "guide",
  };
}

/** La IA elige entre pasajes ya seleccionados. El texto bíblico nunca lo escribe el modelo. */
export async function aiReflection(topic: Topic, candidates: Passage[], onUsage?: (usage: Usage) => Promise<void>): Promise<Reflection | null> {
  try {
    const list = candidates
      .map((p, i) => `${i + 1}. ${formatRef(p.ref)}\nTexto: ${getPassage(p.ref).map((v) => v.text).join(" ")}\nContexto: ${p.note}`)
      .join("\n\n");
    const text = await complete({
      ...aiModel(),
      maxTokens: 2000,
      onUsage,
      signal: AbortSignal.timeout(20_000),
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: `Tema: ${topic.name}\n\nPasajes:\n\n${list}` },
      ],
      schema: { name: "nota", schema: z.toJSONSchema(Output) },
    });
    const parsed = Output.parse(JSON.parse(text));
    const passage = candidates[parsed.choice - 1];
    if (!passage || !parsed.reflection.trim() || !parsed.question.trim()) return null;
    return { ref: passage.ref, reflection: parsed.reflection.trim(), question: parsed.question.trim(), source: "ai" };
  } catch (error) {
    // La lectura del día no puede depender de un servicio externo: se usa la nota de Christigo.
    console.error("Reflexión con IA no disponible:", error instanceof Error ? error.message : error);
    return null;
  }
}
