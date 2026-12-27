import { DEBATES } from "@/data/debates";
import { QUESTIONS } from "@/data/questions";
import type { Answers } from "@/data/quiz";

/** Las difíciles que más se preguntan van delante; el resto, en su orden. */
const FIRST = ["dios-existe", "mal", "muerte", "ciencia", "resurreccion", "oracion", "contradicciones", "silencio"];
const rank = (id: string) => { const at = FIRST.indexOf(id); return at < 0 ? FIRST.length : at; };
const HARD = [...DEBATES].sort((a, b) => rank(a.id) - rank(b.id)).map(({ id, text }) => ({ id, text }));

/** Todas las preguntas con respuesta escrita. A quien duda, primero las difíciles; a los demás, una de cada. */
export function writtenOrder(answers: Answers, topics: string[]) {
  const mine = (q: (typeof QUESTIONS)[number]) => q.topics.some((t) => topics.includes(t));
  const daily = [...QUESTIONS].sort((a, b) => Number(mine(b)) - Number(mine(a))).map(({ id, text }) => ({ id, text }));
  const doubts = answers.motive === "dudas" || answers.obstacle === "creer" || answers.obstacle === "choque" || answers.faith === "busco" || answers.faith === "no";
  if (doubts) return [...HARD, ...daily];
  return HARD.flatMap((q, i) => (daily[i] ? [q, daily[i]] : [q]));
}
