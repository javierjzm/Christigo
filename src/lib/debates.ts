import { inDanger, plain } from "@/content/danger";
import { debateById, DEBATES, type Debate } from "@/content/debates";
import { questionById } from "@/content/questions";

/** Como mucho dos: cada ficha son unos 600 tokens en cada mensaje. */
const MOST = 2;

/** Las fichas que tocan el tema de una pregunta, la que más encaja primero. Si alguien está en peligro, ninguna. */
export function pickDebates(text: string): Debate[] {
  if (inDanger(text)) return [];
  const words = plain(text);
  // "¿Dios existe?" es la más general: si empata con otra, gana la otra.
  const weight = (d: Debate) => (d.text === text.trim() ? 100 : d.match.filter((rule) => rule.test(words)).length - (d.id === "dios-existe" ? 0.5 : 0));
  return DEBATES.map((debate) => ({ debate, hits: weight(debate) }))
    .filter((d) => d.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, MOST).map((d) => d.debate);
}

const links = (list: { ref: string; note: string }[]) => list.map((l) => `[[${l.ref}]] ${l.note}`).join("\n");

const card = (d: Debate) => `Ficha: ${d.text}
Respuesta corta: ${d.summary}
Razones de quien cree: ${d.reasons.join(" ")}
Objeción más fuerte: ${d.objection}
Qué se responde: ${d.reply}
Lo que sigue abierto: ${d.open}
Pasajes: ${links(d.links)}
Fuentes: ${d.sources.join("; ")}`;

/**
 * Lo que se añade a las instrucciones para contestar con datos comprobados, sin otra llamada a la IA.
 * "about" es la respuesta ya escrita que la persona acaba de leer; "before", su pregunta anterior, por si esta la continúa.
 */
export function background({ text, about, before }: { text: string; about?: string; before?: string }) {
  if (inDanger(text)) return "";
  const read = about ? debateById(about) : undefined;
  const now = pickDebates(text);
  const chosen = [...new Set([...(read ? [read] : []), ...(now.length || read || !before ? now : pickDebates(before))])].slice(0, MOST);
  const question = about ? questionById(about) : undefined;
  return [
    chosen.length && `Datos comprobados por Christigo sobre este tema. Úsalos solo si vienen al caso, con tus palabras y sin nombrar la ficha. Si contradicen lo que recuerdas, valen estos.\n\n${chosen.map(card).join("\n\n")}`,
    read && `Acaba de leer en la app la respuesta corta, las razones y la objeción de «${read.text}». No las repitas: sigue desde ahí.`,
    question && `Acaba de leer en la app esta respuesta a «${question.text}»: ${question.summary}\n${links(question.links)}\nDónde no hay acuerdo: ${question.dispute}\nNo la repitas: sigue desde ahí.`,
  ].filter(Boolean).map((part) => `\n\n${part}`).join("");
}
