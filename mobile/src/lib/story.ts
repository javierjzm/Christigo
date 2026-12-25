import { BOOKS } from "@/data/books";
import { topicById } from "@/data/topics";
import { ART, artOf, artOfTopic, artOfChapter, type ArtId } from "./art";
import { chapterCount, formatRef, getChapter, getPassage, neighbour, parseRef, type Verse } from "./bible";
import { dayOf } from "./days";
import { SHOTS, type Shot } from "./shots";

/** Una página de lectura: versículos enteros y seguidos. "ref" los nombra, como "JON 1:1-3". */
export type Page = { ref: string; verses: Verse[]; shot: Shot };
export const shotOf = (art: ArtId, zoom = 1): Shot => [art, ...(ART[art].focus as [number, number]), zoom];

/** Junta versículos enteros mientras quepan. Uno muy largo va solo en su página. "taken" es lo que ocupa el título en la primera. */
function paginate(verses: Verse[], max: number, taken = 0): Verse[][] {
  const pages: Verse[][] = [];
  let used = taken;
  for (const verse of verses) {
    if (!pages.length) pages.push([]);
    else if (used + verse.text.length > max) { pages.push([]); used = 0; }
    pages.at(-1)!.push(verse);
    used += verse.text.length;
  }
  return pages;
}

function toPages(book: string, chapter: number, verses: Verse[], shots: Shot[], max: number): Page[] {
  let read = 0;
  return paginate(verses, max, 30).map((group) => {
    const [from, to] = [group[0].number, group.at(-1)!.number];
    const shot = shots[Math.min(shots.length - 1, Math.floor((read / verses.length) * shots.length))];
    read += group.length;
    return { ref: `${book} ${chapter}:${from}${to > from ? `-${to}` : ""}`, verses: group, shot };
  });
}

/** Cambia de encuadre cada pocos versículos y va alternando los cuadros del capítulo. */
function chapterShots(book: string, chapter: number, verses: number): Shot[] {
  const art = artOfChapter(book, chapter);
  const zooms = [1, 1.35, 1.12, 1.5];
  return Array.from({ length: Math.max(1, Math.ceil(verses / 3)) }, (_, i) => {
    const [name, x, y, zoom] = shotOf(art[Math.floor(i / 2) % art.length], zooms[i % zooms.length]);
    return [name, i % 2 ? Math.min(90, x + 18) : x, y, zoom];
  });
}

export type StoryParams = {
  /** Clave de un día del viaje o de un tema, como "jonas/1". */
  dia?: string;
  libro?: string; capitulo?: string; v?: string;
  /** Pasajes sueltos separados por "|". */
  pasajes?: string;
};
export type Story = {
  title: string;
  pages: Page[];
  start: number;
  /** Lo que se anota al llegar al final. */
  done: { kind: "part"; key: string } | { kind: "step"; key: string } | { kind: "none" };
  chapter?: { book: string; chapter: number };
  next?: { label: string; params: StoryParams };
  question?: string;
  /** Contexto del pasaje. */
  note?: string;
};

const ofPassages = (refs: string[], max: number, shots?: Shot[]) => refs.flatMap((ref) => {
  const r = parseRef(ref);
  return r ? toPages(r.book, r.chapter, getPassage(ref), shots ?? [shotOf(artOf(ref))], max) : [];
});

/** Prepara una historia a partir de los parámetros de la ruta. Null si no existe. */
export function buildStory(p: StoryParams, max = 300): Story | null {
  const built = build(p, max);
  return built?.pages.length ? built : null;
}

function build(p: StoryParams, max: number): Story | null {
  if (p.dia) {
    const day = dayOf(p.dia);
    const r = day && parseRef(day.ref);
    if (!day || !r) return null;
    const topic = topicById(day.key.split("/")[0]);
    const shots = topic ? [shotOf(artOfTopic(topic.id, Number(day.key.split("/")[1]) - 1, day.ref))]
      : SHOTS[day.key] ?? artOfChapter(r.book, r.chapter).map((a, i) => shotOf(a, 1 + i * 0.2));
    return {
      title: topic ? formatRef(day.ref) : day.title, pages: ofPassages([day.ref], max, shots), start: 0,
      done: { kind: "step", key: day.key }, chapter: { book: r.book, chapter: r.chapter }, note: day.note, question: day.question,
    };
  }
  if (p.libro) {
    const chapter = Number(p.capitulo);
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > chapterCount(p.libro)) return null;
    const verses = getChapter(p.libro, chapter);
    const all = toPages(p.libro, chapter, verses, chapterShots(p.libro, chapter, verses.length), max);
    const next = neighbour(p.libro, chapter, 1);
    return {
      title: `${BOOKS[p.libro]} ${chapter}`, pages: all,
      start: Math.max(0, all.findIndex((page) => page.verses.some((v) => v.number === Number(p.v)))),
      done: { kind: "part", key: `${p.libro} ${chapter}` }, chapter: { book: p.libro, chapter },
      next: next ? { label: `${BOOKS[next.book]} ${next.chapter}`, params: { libro: next.book, capitulo: String(next.chapter) } } : undefined,
    };
  }
  const refs = (p.pasajes ?? "").split("|").filter((ref) => getPassage(ref).length);
  if (!refs.length) return null;
  const only = refs.length === 1 ? parseRef(refs[0]) : null;
  return {
    title: only ? formatRef(refs[0]) : "Tus pasajes", pages: ofPassages(refs, max), start: 0,
    done: { kind: "none" },
    chapter: only ? { book: only.book, chapter: only.chapter } : undefined,
  };
}

/** Tiempo de lectura de un versículo, en milisegundos. */
export const readingTime = (text: string) => 1900 + text.split(/\s+/).length * 330;

/** Alto del cuadro de una página. Si no queda sitio para leer, con pantalla baja o letra grande, no hay cuadro. */
export const pictureHeight = (height: number, scale: number) => (height / scale < 450 ? 0 : Math.round(Math.min(260, height * (scale >= 1.35 ? 0.18 : 0.27))));

/** En la lectura el cuadro es una franja: con más texto en cada página hay que tocar menos veces "Siguiente". */
export const stripHeight = (height: number, scale: number) => Math.min(150, Math.round(pictureHeight(height, scale) * 0.6));

/** Letras que caben en una página casi sin desplazarla: lo que dejan la cabecera, el cuadro y los botones. */
export function pageCapacity(width: number, height: number, scale: number) {
  const perLine = Math.floor((width - 36) / (22 * scale * 0.5));
  const lines = Math.floor((height - stripHeight(height, scale) - 270) / (32 * scale));
  return Math.max(220, Math.min(480, Math.floor(perLine * lines * 0.9)));
}

/** El principio de un pasaje: versículos enteros mientras quepan. */
export function excerpt(ref: string, max = 220) {
  const verses = getPassage(ref);
  const text = (paginate(verses, max)[0] ?? []).map((v) => v.text.trim()).join(" ");
  if (text.length <= max * 1.2) return text;
  // Un versículo largo se corta por un signo de puntuación.
  const stop = [...text.slice(0, max).matchAll(/[.;:?!,](?=\s)/g)].at(-1)?.index ?? text.lastIndexOf(" ", max);
  return `${text.slice(0, stop)}…`;
}
