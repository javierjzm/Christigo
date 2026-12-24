import { TOPICS } from "@/data/topics";
import { artOf, seedOf, type ArtId } from "./art";
import { getPassage, parseRef } from "./bible";
import type { StoryParams } from "./story";
import { splitText } from "./story";

export type Post = { ref: string; art: ArtId; note: string; story: StoryParams };

/** Escenas escogidas que abren una de las historias de arriba. */
const PICKED: Post[] = [
  { ref: "MAT 6:28", art: "lirios", note: "Jesús habla a gente preocupada por la comida y la ropa. Señala las flores.", story: { serie: "lirios" } },
  { ref: "JON 1:4", art: "tempestad", note: "Jonás va en dirección contraria a Nínive. La tormenta le alcanza dormido.", story: { serie: "jonas" } },
  { ref: "GEN 11:4", art: "babel", note: "El miedo que hay detrás de la torre: acabar dispersos.", story: { serie: "babel" } },
  { ref: "RUT 1:16", art: "noemi", note: "Noemí les pide que se vayan. Orfa vuelve a casa y Rut se queda.", story: { serie: "historia-rut" } },
  { ref: "PSA 8:3", art: "estrellas", note: "El salmo empieza y termina con la misma frase. En medio, alguien mira el cielo.", story: { serie: "salmo8" } },
  { ref: "LUK 15:20", art: "hijo", note: "El hijo trae preparada una disculpa. El padre corre hacia él antes de escucharla.", story: { serie: "hijo" } },
  { ref: "DAN 6:20", art: "daniel", note: "El rey ha pasado la noche sin dormir y pregunta desde fuera del foso.", story: { serie: "daniel" } },
];

const order = <T,>(items: T[], key: (item: T) => string, day: string) =>
  [...items].sort((a, b) => seedOf(day + key(a)) - seedOf(day + key(b)));

/** Publicaciones de un día: dos de los temas elegidos, dos escenas y una de otro tema. No repite cuadro si puede. */
export function dailyFeed(day: string, topics: string[], size = 5): Post[] {
  const mine = TOPICS.filter((t) => topics.includes(t.id));
  const toPosts = (list: typeof TOPICS): Post[] => order(list.flatMap((t) => t.passages), (p) => p.ref, day).map(({ ref, note }) => {
    const r = parseRef(ref)!;
    return { ref, note, art: artOf(ref), story: { libro: r.book, capitulo: String(r.chapter), v: String(r.from) } };
  });
  const own = toPosts(mine);
  const others = toPosts(TOPICS.filter((t) => !topics.includes(t.id)));
  const scenes = order(PICKED, (p) => p.ref, day);
  const feed: Post[] = [];
  const add = (from: Post[]) => {
    const fresh = from.filter((p) => !feed.some((f) => f.ref === p.ref));
    const next = fresh.find((p) => !feed.some((f) => f.art === p.art)) ?? fresh[0];
    if (next) feed.push(next);
  };
  for (const from of [own, scenes, others, own, scenes]) if (feed.length < size) add(from);
  while (feed.length < size) add(others.length ? others : scenes);
  return feed;
}

/** Lo que cabe de un pasaje sobre el cuadro: versículos enteros mientras quepan. */
export function excerpt(ref: string, max = 220) {
  const verses = getPassage(ref);
  const shown: string[] = [];
  for (const v of verses) {
    if (shown.length && shown.join(" ").length + v.text.length > max) break;
    shown.push(v.text.trim());
  }
  const text = shown.join(" ");
  if (text.length <= max * 1.2) return { number: verses[0]?.number ?? 0, text };
  return { number: verses[0].number, text: `${splitText(text, max)[0].replace(/[,;:]$/, "")}…` };
}
