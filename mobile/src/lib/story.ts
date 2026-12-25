import { BOOKS } from "@/data/books";
import { planById } from "@/data/plans";
import { topicById } from "@/data/topics";
import { ART, artOf, artOfTopic, artOfChapter, PLAN_ART, type ArtId } from "./art";
import { chapterCount, formatRef, getChapter, getPassage, neighbour, parseRef, type Verse } from "./bible";

/** Encuadre: cuadro, punto que se mira en tanto por ciento y aumento. */
export type Shot = [art: ArtId, x: number, y: number, zoom: number];
/** Una página de lectura: versículos enteros y seguidos. "ref" los nombra, como "JON 1:1-3". */
export type Page = { ref: string; verses: Verse[]; shot: Shot };
type Series = { id: string; name: string; about: string; art: ArtId; parts: { title: string; ref: string; shots?: Shot[] }[] };

/** Historias por partes. Cada parte es la lectura de un día. */
export const SERIES: Series[] = [
  { id: "jonas", name: "Jonás", about: "Le piden ir a Nínive y coge un barco hacia el otro lado.", art: "jonas", parts: [
    { title: "Huir por mar", ref: "JON 1:1-16", shots: [["mar", 35, 70, 1], ["mar", 40, 70, 1.25], ["ola", 30, 70, 1.25], ["tempestad", 50, 60, 1], ["tempestad", 55, 85, 1.9], ["tempestad", 35, 55, 1.8], ["ola", 60, 60, 1.1], ["tempestad", 50, 35, 1.35], ["mar", 50, 60, 1.1]] },
    { title: "Dentro del pez", ref: "JON 2:1-10", shots: [["jonas", 44, 50, 1], ["ola", 45, 60, 1.3], ["ola", 70, 40, 1.5], ["jonas", 50, 50, 1.3]] },
    { title: "Una ciudad que cambia", ref: "JON 3:1-10", shots: [["babel", 85, 75, 1.7], ["babel", 45, 45, 1.05], ["babel", 30, 40, 1.5]] },
    { title: "El enfado de Jonás", ref: "JON 4:1-11", shots: [["trigal", 50, 45, 1.1], ["trigal", 60, 20, 1.6], ["espigas", 45, 20, 1.4], ["trigal", 30, 50, 1.3]] },
  ] },
  { id: "historia-rut", name: "Rut", about: "Una viuda extranjera que se queda cuando podía irse.", art: "rut", parts: [
    { title: "Volver a Belén", ref: "RUT 1:1-22", shots: [["trigal", 45, 50, 1.1], ["espigas", 45, 55, 1.1], ["noemi", 85, 45, 1.25], ["noemi", 28, 45, 1.25], ["noemi", 26, 28, 1.9], ["trigal", 60, 50, 1.2], ["espigas", 25, 60, 1.5]] },
    { title: "En el campo de Booz", ref: "RUT 2:1-23", shots: [["espigas", 45, 55, 1.1], ["rut", 72, 40, 1.1], ["espigas", 25, 60, 1.5], ["trigal", 45, 50, 1.2]] },
    { title: "La era, de noche", ref: "RUT 3:1-18", shots: [["trigal", 45, 40, 1.2], ["espigas", 60, 30, 1.4], ["trigal", 60, 60, 1.4]] },
    { title: "Una familia nueva", ref: "RUT 4:1-22", shots: [["rut", 45, 45, 1.1], ["rut", 72, 30, 1.5], ["noemi", 28, 45, 1.3], ["espigas", 45, 40, 1.2]] },
  ] },
  { id: "hijo", name: "El hijo pródigo", about: "Un hijo que se va con su herencia y un padre que lo espera.", art: "hijo", parts: [
    { title: "El hijo que vuelve", ref: "LUK 15:11-24", shots: [["hijo", 75, 25, 1.7], ["trigal", 50, 45, 1.1], ["espigas", 50, 55, 1.2], ["hijo", 25, 80, 1.8], ["hijo", 30, 45, 1.05], ["hijo", 28, 35, 2]] },
  ] },
  { id: "babel", name: "Babel", about: "Una torre para llegar al cielo y una lengua que se rompe en muchas.", art: "babel", parts: [
    { title: "La torre", ref: "GEN 11:1-9", shots: [["babel", 85, 75, 1.7], ["babel", 45, 45, 1.05], ["babel", 12, 95, 2], ["babel", 55, 20, 1.6], ["babel", 30, 40, 1.5]] },
  ] },
  { id: "salmo8", name: "Salmo 8", about: "Alguien mira el cielo de noche y se pregunta qué pinta aquí.", art: "estrellas", parts: [
    { title: "Mirar las estrellas", ref: "PSA 8:1-9", shots: [["estrellas", 60, 20, 1.3], ["estrellas", 35, 45, 1.1], ["estrellas", 80, 90, 1.7]] },
  ] },
  { id: "lirios", name: "Los lirios", about: "Jesús habla de las preocupaciones señalando las flores.", art: "lirios", parts: [
    { title: "Los lirios del campo", ref: "MAT 6:25-34", shots: [["lirios", 20, 30, 1.2], ["trigal", 55, 30, 1.2], ["lirios", 75, 30, 1.4], ["lirios", 60, 80, 1.5]] },
  ] },
  { id: "daniel", name: "Daniel y los leones", about: "Un rey atrapado por su propia ley y un hombre que no deja de rezar.", art: "daniel", parts: [
    { title: "El foso", ref: "DAN 6:16-23", shots: [["daniel", 72, 35, 1.1], ["daniel", 20, 35, 1.5], ["daniel", 50, 90, 1.5], ["daniel", 74, 25, 1.9]] },
  ] },
  // Sin cuadro propio de la escena se usan paisajes: no enseñan algo que el texto no dice.
  { id: "jose", name: "José", about: "Sus hermanos lo venden. Años después, tienen que pedirle pan.", art: "trigal", parts: [
    { title: "La túnica y los sueños", ref: "GEN 37:3-11", shots: [["espigas", 45, 55, 1.1], ["trigal", 45, 50, 1.2], ["estrellas", 60, 20, 1.3], ["estrellas", 35, 45, 1.1]] },
    { title: "Vendido", ref: "GEN 37:18-28", shots: [["trigal", 60, 30, 1.3], ["trigal", 45, 50, 1.1], ["mar", 40, 70, 1.25]] },
    { title: "En la cárcel", ref: "GEN 39:20-23", shots: [["mar", 50, 60, 1.1], ["mar", 35, 70, 1.4]] },
    { title: "Los sueños del faraón", ref: "GEN 41:25-41", shots: [["trigal", 45, 50, 1.1], ["espigas", 45, 55, 1.1], ["trigal", 60, 50, 1.4], ["espigas", 25, 60, 1.5]] },
    { title: "Yo soy José", ref: "GEN 45:1-8", shots: [["espigas", 60, 30, 1.3], ["trigal", 55, 30, 1.2], ["espigas", 45, 40, 1.1]] },
  ] },
  { id: "pedro", name: "Pedro", about: "Pescador impulsivo: promete mucho, falla y vuelve a empezar.", art: "tempestad", parts: [
    { title: "Las redes vacías", ref: "LUK 5:1-11", shots: [["mar", 50, 60, 1.1], ["ola", 45, 60, 1.2], ["mar", 35, 70, 1.4]] },
    { title: "Andar sobre el agua", ref: "MAT 14:22-33", shots: [["ola", 45, 60, 1.1], ["ola", 60, 40, 1.4], ["ola", 30, 70, 1.3]] },
    { title: "Un nombre nuevo", ref: "MAT 16:13-19", shots: [["mar", 50, 40, 1.2], ["ola", 70, 40, 1.4], ["mar", 40, 70, 1.3]] },
    { title: "El canto del gallo", ref: "LUK 22:54-62", shots: [["estrellas", 50, 50, 1.1], ["estrellas", 80, 90, 1.6], ["estrellas", 35, 45, 1.3]] },
    { title: "Junto a las brasas", ref: "JOH 21:15-19", shots: [["mar", 50, 50, 1], ["mar", 40, 70, 1.3]] },
  ] },
  { id: "jeremias", name: "Jeremías", about: "Un profeta que se queja, quiere callarse y no puede.", art: "jeremias", parts: [
    { title: "No sé hablar", ref: "JER 1:4-10", shots: [["jeremias", 58, 40, 1], ["jeremias", 60, 25, 1.6]] },
    { title: "El taller del alfarero", ref: "JER 18:1-6", shots: [["trigal", 45, 50, 1.2], ["jeremias", 58, 40, 1.2]] },
    { title: "Fuego en los huesos", ref: "JER 20:7-9", shots: [["jeremias", 60, 25, 1.7], ["ola", 60, 40, 1.4], ["jeremias", 58, 40, 1.1]] },
    { title: "Carta a los desterrados", ref: "JER 29:4-14", shots: [["trigal", 45, 50, 1.1], ["espigas", 45, 55, 1.1], ["jeremias", 58, 40, 1.2]] },
    { title: "Nuevas cada mañana", ref: "LAM 3:19-26", shots: [["jeremias", 60, 25, 1.5], ["mar", 50, 40, 1.1]] },
  ] },
];
export const seriesById = (id: string) => SERIES.find((s) => s.id === id);

export const shotOf = (art: ArtId, zoom = 1): Shot => [art, ...(ART[art].focus as [number, number]), zoom];

/** Junta versículos enteros mientras quepan. Uno muy largo va solo en su página. */
function paginate(verses: Verse[], max: number): Verse[][] {
  const pages: Verse[][] = [];
  let used = 0;
  for (const verse of verses) {
    if (!pages.length || used + verse.text.length > max) { pages.push([]); used = 0; }
    pages.at(-1)!.push(verse);
    used += verse.text.length;
  }
  return pages;
}

function toPages(book: string, chapter: number, verses: Verse[], shots: Shot[], max: number): Page[] {
  let read = 0;
  return paginate(verses, max).map((group) => {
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
  /** Historia y su parte, desde 1. */
  serie?: string; parte?: string;
  /** Plan y día, desde 1. */
  plan?: string; dia?: string;
  libro?: string; capitulo?: string; v?: string;
  /** Pasaje de un tema, desde 1. */
  tema?: string; n?: string;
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
  if (p.serie) {
    const series = seriesById(p.serie);
    const index = Number(p.parte ?? 1) - 1;
    const part = series?.parts[index];
    const r = part && parseRef(part.ref);
    if (!series || !r) return null;
    return {
      title: part.title,
      pages: ofPassages([part.ref], max, part.shots), start: 0,
      done: { kind: "step", key: `${series.id}/${index + 1}` },
      chapter: { book: r.book, chapter: r.chapter },
    };
  }
  if (p.plan) {
    const plan = planById(p.plan);
    const day = Number(p.dia);
    const content = plan?.days[day - 1];
    const r = content && parseRef(content.ref);
    if (!plan || !r) return null;
    const shots = artOfChapter(r.book, r.chapter).map((a, i) => shotOf(a, 1 + i * 0.2));
    return {
      title: content.title, pages: ofPassages([content.ref], max, plan.id === "salmos" ? [shotOf(PLAN_ART.salmos), ...shots] : shots), start: 0,
      done: { kind: "step", key: `${plan.id}/${day}` }, chapter: { book: r.book, chapter: r.chapter }, question: content.question,
    };
  }
  if (p.tema) {
    const topic = topicById(p.tema);
    const n = Number(p.n);
    const passage = topic?.passages[n - 1];
    const r = passage && parseRef(passage.ref);
    if (!topic || !r) return null;
    return {
      title: formatRef(passage.ref), pages: ofPassages([passage.ref], max, [shotOf(artOfTopic(topic.id, n - 1, passage.ref))]), start: 0,
      done: { kind: "step", key: `${topic.id}/${n}` }, chapter: { book: r.book, chapter: r.chapter }, note: passage.note, question: topic.questions[(n - 1) % topic.questions.length],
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

/** Letras que caben en una página sin desplazarla: lo que dejan la cabecera, el cuadro y los botones. */
export function pageCapacity(width: number, height: number, scale: number) {
  const perLine = Math.floor((width - 36) / (22 * scale * 0.5));
  const lines = Math.floor((height - pictureHeight(height, scale) - 270) / (32 * scale));
  return Math.max(130, Math.min(420, Math.floor(perLine * lines * 0.85)));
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
