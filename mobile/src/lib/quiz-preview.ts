import { questionById } from "@/data/questions";
import type { Answers } from "@/data/quiz";

export type Preview = { question: string; text: string; ref: string; note: string; dispute?: string; closing?: string };

/** Una respuesta de muestra con la voz elegida. Está escrita por Christigo: enseña el efecto de cada opción sin usar la IA. */
export function preview(a: Answers): Preview {
  const q = questionById("miedo")!;
  const link = q.links.at(-1)!;
  const outside = a.faith === "no" || a.faith === "busco";
  const text = [
    a.tone === "cercano" ? "Te entiendo, el miedo cansa mucho." : a.tone === "franco" ? "No." : undefined,
    outside ? "En los relatos de la Biblia tiene miedo gente que confía, y también Jesús." : "En la Biblia tiene miedo gente que confía, y también Jesús.",
    a.level === "nada" && a.length !== "breve" ? "Marcos es uno de los cuatro libros que cuentan su vida." : undefined,
    a.style === "contexto" || a.length === "larga" || a.interest === "trasfondo" ? "Marcos lo sitúa en Getsemaní, junto a Jerusalén, la noche en que lo detienen." : undefined,
  ].filter(Boolean).join(" ");
  return {
    question: q.text, text, ref: link.ref,
    note: a.obstacle === "lenguaje" ? "«Atemorizarse» es asustarse de verdad: el texto no lo disimula." : link.note,
    dispute: a.dispute === "frase" ? "No todas las tradiciones lo leen igual." : a.dispute ? q.dispute : undefined,
    closing: a.style === "preguntas" ? q.closing : undefined,
  };
}
