import { TOPICS, type Topic } from "@/data/topics";
import { formatRef } from "./bible";
import { addDays, daysBetween } from "./dates";
import { stepByKey } from "./steps";
import { excerpt } from "./story";

/** El versículo que toca: su clave, como "calma/4", desde qué día y cuándo se leyó. */
export type Daily = { key: string; since: string; read: string | null };
/** Un aviso previsto. "turn" dice qué cuenta: 0, el versículo; 1, su contexto; 2, una pregunta. */
export type Notice = { date: string; key: string; turn: number };
type Done = (key: string) => boolean;

/** Días que se espera a que se lea. Después se pasa al siguiente y este queda para más adelante. */
export const TURNS = 3;

/** Uno de cada tema por turno, para que no salgan seguidos los del mismo. */
function mix(topics: Topic[]) {
  const most = Math.max(0, ...topics.map((t) => t.passages.length));
  return Array.from({ length: most }, (_, i) => topics.filter((t) => i < t.passages.length).map((t) => `${t.id}/${i + 1}`)).flat();
}
/** Orden de los versículos: primero los de sus temas. Sin los que ya son del viaje. */
export const dailyOrder = (topics: string[], inRoute: string[]) =>
  [...mix(TOPICS.filter((t) => topics.includes(t.id))), ...mix(TOPICS.filter((t) => !topics.includes(t.id)))].filter((key) => !inRoute.includes(key));

/** El siguiente sin leer. Leídos todos, se vuelve a empezar. */
function after(order: string[], key: string, done: Done) {
  const at = order.indexOf(key) + 1;
  const rest = [...order.slice(at), ...order.slice(0, at)];
  return rest.find((k) => k !== key && !done(k)) ?? rest[0];
}

/** El versículo de un día. Leído, cambia al día siguiente; sin leer, sigue siendo el mismo. */
export function dailyOn(day: string, saved: Daily | null, order: string[], done: Done): Daily {
  let now = saved ?? { key: after(order, "", done), since: day, read: null };
  for (;;) {
    const until = now.read ? addDays(now.read, 1) : addDays(now.since, TURNS);
    if (day < until) return now;
    now = { key: after(order, now.key, done), since: until, read: null };
  }
}

/** Avisos de los próximos días si no se abre la app. El de un día en que ya se ha leído no sale. */
export function planNotices(today: string, days: number, readToday: boolean, saved: Daily | null, order: string[], done: Done): Notice[] {
  return Array.from({ length: days }, (_, i) => addDays(today, i)).flatMap((date, i) => {
    const { key, since, read } = dailyOn(date, saved, order, done);
    return read === date || (i === 0 && readToday) ? [] : [{ date, key, turn: Math.max(0, daysBetween(since, date)) }];
  });
}

/** Qué versículo toca en los próximos días si no se abre la app. Solo los días en que cambia. */
export function planVerses(today: string, days: number, saved: Daily | null, order: string[], done: Done) {
  const all = Array.from({ length: days }, (_, i) => addDays(today, i)).map((date) => ({ date, key: dailyOn(date, saved, order, done).key }));
  return all.filter((v, i) => v.key !== all[i - 1]?.key);
}

/** Lo que dice el aviso. Sin "show" no se ve nada personal en la pantalla bloqueada. */
export function noticeText({ key, turn }: Pick<Notice, "key" | "turn">, show: boolean) {
  const step = stepByKey(key);
  if (!show || !step) return { title: "Tu versículo de hoy", body: "Está listo para cuando tengas un momento." };
  const name = formatRef(step.ref);
  if (turn === 1 && step.note) return { title: `El contexto de ${name}`, body: step.note };
  if (turn === 2 && step.question) return { title: `Una pregunta con ${name}`, body: step.question };
  return { title: name, body: `«${excerpt(step.ref, 170)}»` };
}
