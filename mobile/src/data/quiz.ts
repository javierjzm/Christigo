// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/**
 * Cuestionario del principio. Cada respuesta cambia algo: la voz de la IA, las lecturas o el
 * recordatorio. No se pregunta nada que no se use. "effect" cuenta a la persona qué cambia; lo que
 * recibe el modelo está en src/lib/voice.ts.
 */
export type Option = {
  id: string; label: string; hint?: string; sample?: string; effect?: string;
  /** Solo se puede elegir con Premium. Dice qué plan se enseña al lado; cualquiera de los dos la abre. */
  plan?: "month" | "year";
};

export const QUIZ = {
  motive: [
    { id: "entender", label: "Quiero entender la Biblia" },
    { id: "momento", label: "Paso por un momento difícil" },
    { id: "dudas", label: "Tengo dudas de fe" },
    { id: "habito", label: "Quiero leer más a menudo" },
    { id: "curiosidad", label: "Curiosidad, sin más" },
  ],
  mood: [
    { id: "tranquilas", label: "Tranquilas" },
    { id: "llenas", label: "Con mucho encima" },
    { id: "cambio", label: "De cambios" },
    { id: "duras", label: "Duras" },
  ],
  rhythm: [
    { id: "manana", label: "Al empezar el día" },
    { id: "mediodia", label: "A mediodía" },
    { id: "noche", label: "Por la noche" },
    { id: "libre", label: "Cuando me acuerde" },
  ],
  level: [
    { id: "nada", label: "Casi nada", effect: "Te digo quién es cada personaje." },
    { id: "algo", label: "Algunas historias", effect: "Sitúo cada texto en una frase." },
    { id: "mucho", label: "La leo a menudo", effect: "Entro en detalles históricos y literarios." },
  ],
  interest: [
    { id: "historias", label: "Historias con personajes", effect: "Empiezo por historias con personajes." },
    { id: "jesus", label: "Jesús y lo que contaba", effect: "Busco primero en los Evangelios." },
    { id: "sabiduria", label: "Consejos para el día a día", effect: "Busco primero en los textos de sabiduría." },
    { id: "poesia", label: "Poesía y oración", effect: "Busco primero en los Salmos." },
    { id: "trasfondo", label: "La historia que hay detrás", effect: "Te cuento la época de cada texto." },
  ],
  faith: [
    { id: "practico", label: "Creo y practico", effect: "Hablo contigo como creyente." },
    { id: "manera", label: "Creo a mi manera", effect: "No doy por hecho cómo vives la fe." },
    { id: "busco", label: "Estoy buscando", effect: "No doy por hecho que creas." },
    { id: "no", label: "No creo", effect: "Cuento lo que dice el texto, sin dar por hecho que creas." },
  ],
  tradition: [
    { id: "catolica", label: "Católica", effect: "Tengo en cuenta la lectura católica." },
    { id: "evangelica", label: "Evangélica o protestante", effect: "Tengo en cuenta la lectura protestante." },
    { id: "ortodoxa", label: "Ortodoxa", effect: "Tengo en cuenta la lectura ortodoxa." },
    { id: "otra", label: "Otra" },
    { id: "ninguna", label: "Ninguna" },
  ],
  obstacle: [
    { id: "lenguaje", label: "No entiendo cómo está escrita", effect: "Te aclaro las palabras antiguas." },
    { id: "inicio", label: "No sé por dónde empezar", effect: "Te digo qué leer después." },
    { id: "choque", label: "Hay partes que me chocan", effect: "No suavizo los textos duros: los explico." },
    { id: "creer", label: "Me cuesta creérmelo", effect: "Separo lo que dice el texto de lo que se cree." },
    { id: "tiempo", label: "Me falta tiempo", effect: "Elijo pasajes cortos." },
    { id: "nada", label: "Nada en especial" },
  ],
  style: [
    { id: "directo", label: "Al grano", sample: "No quería que Dios perdonara a Nínive. Lo confiesa él mismo en el capítulo 4.", effect: "Primero la respuesta, sin rodeos." },
    { id: "contexto", label: "Con contexto", sample: "Nínive era una gran ciudad de Asiria, el imperio que acabó arrasando Israel. Jonás no quería verla perdonada.", effect: "Te cuento quién escribió el texto y qué pasaba." },
    { id: "preguntas", label: "Con preguntas", sample: "Lo dice al final del libro. Antes de leerlo: ¿te has enfadado alguna vez porque perdonaron a alguien?", effect: "Acabo con una pregunta para que llegues por tu cuenta." },
  ],
  tone: [
    { id: "cercano", label: "Cercano", sample: "Uf, eso deja mal cuerpo. ¿Qué ha pasado? Lo miramos sin prisa.", effect: "Te hablo con cercanía." },
    { id: "sereno", label: "Sereno", sample: "Una discusión así pesa. Quizá ayude leer cómo se reencuentran Jacob y Esaú antes de decidir.", effect: "Te hablo con calma." },
    { id: "franco", label: "Franco", sample: "Si te importa, llámala. Proverbios insiste en que una respuesta suave baja el enfado.", effect: "Te hablo con franqueza." },
  ],
  length: [
    { id: "breve", label: "Un vistazo", hint: "Unas 50 palabras", effect: "Respuestas de unas 50 palabras." },
    { id: "media", label: "Lo justo", hint: "Unas 100 palabras", plan: "month", effect: "Respuestas de unas 100 palabras." },
    { id: "larga", label: "Con calma", hint: "Hasta 250 palabras", plan: "year", effect: "Respuestas largas, de hasta 250 palabras." },
  ],
  correct: [
    { id: "claro", label: "Dímelo claro", effect: "Si un texto no dice lo que creías, te lo digo claro." },
    { id: "tacto", label: "Dímelo con tacto", effect: "Si un texto no dice lo que creías, te lo digo con tacto." },
    { id: "pregunta", label: "Pregúntame antes", effect: "Si un texto no dice lo que creías, primero te pregunto cómo lo lees." },
  ],
  dispute: [
    { id: "todas", label: "Enséñame todas las lecturas", effect: "Si no hay acuerdo, te enseño las distintas lecturas." },
    { id: "extendida", label: "Empieza por la más extendida", effect: "Si no hay acuerdo, empiezo por la lectura más extendida." },
    { id: "frase", label: "Avísame en una frase", effect: "Si no hay acuerdo, te aviso en una frase." },
  ],
  hard: [
    { id: "escucha", label: "Escúchame primero", effect: "Si me cuentas algo duro, primero escucho." },
    { id: "pasaje", label: "Dame algo que leer", effect: "Si me cuentas algo duro, busco un pasaje que acompañe." },
    { id: "pensar", label: "Ayúdame a pensar qué hacer", effect: "Si me cuentas algo duro, te ayudo a pensar el siguiente paso." },
  ],
  avoid: [
    { id: "prueba", label: "«Es una prueba de Dios»" },
    { id: "rezar", label: "«Tienes que rezar más»" },
    { id: "culpa", label: "Que me hagan sentir culpable" },
    { id: "castigo", label: "Castigos e infierno" },
    { id: "frases", label: "Frases hechas" },
  ],
} as const satisfies Record<string, readonly Option[]>;

export type QuizKey = keyof typeof QUIZ;
type Id<K extends QuizKey> = (typeof QUIZ)[K][number]["id"];
/** Una respuesta por pregunta, salvo lo que no quiere oír, que admite varias. */
export type Answers = { [K in Exclude<QuizKey, "avoid">]?: Id<K> } & { avoid?: Id<"avoid">[] };

export const QUIZ_KEYS = Object.keys(QUIZ) as QuizKey[];
export const options = (key: QuizKey): readonly Option[] => QUIZ[key];
export const picked = (answers: Answers, key: QuizKey): string[] => [answers[key] ?? []].flat();
export const hasAnswers = (answers: Answers) => QUIZ_KEYS.some((key) => picked(answers, key).length > 0);

/** Lee respuestas de fuera. Lo que no existe se quita y queda anotado en "wrong". */
export function readAnswers(value: unknown): { answers: Answers; wrong: string[] } {
  const given = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const answers: Record<string, string | string[]> = {};
  const wrong: string[] = [];
  for (const key of QUIZ_KEYS) {
    const raw = given[key];
    if (raw === undefined || raw === null) continue;
    const list = Array.isArray(raw) ? raw : [raw];
    const known = options(key).map((o) => o.id).filter((id) => list.includes(id));
    if (Array.isArray(raw) !== (key === "avoid") || list.some((id) => !known.includes(id as string))) wrong.push(key);
    if (known.length) answers[key] = key === "avoid" ? known : known[0];
  }
  return { answers: answers as Answers, wrong };
}

/** Qué cambia con estas respuestas, contado a la persona. */
export function effects(answers: Answers): string[] {
  const order: QuizKey[] = ["tone", "style", "length", "level", "faith", "tradition", "interest", "obstacle", "correct", "dispute", "hard"];
  const list = order.flatMap((key) => options(key).find((o) => o.id === answers[key])?.effect ?? []);
  const avoid = options("avoid").filter((o) => picked(answers, "avoid").includes(o.id));
  if (avoid.length) list.push(`Evito esto: ${avoid.map((o) => o.label.charAt(0).toLowerCase() + o.label.slice(1)).join(", ")}.`);
  return list;
}
