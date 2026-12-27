import type { Answers, QuizKey } from "@/content/quiz";
import { topicById } from "@/content/topics";

type Told = Exclude<QuizKey, "avoid" | "rhythm">;
/** Lo que significa cada respuesta para el modelo. "rhythm" no se envía: solo sirve para el recordatorio. */
const VOICE: { [K in Told]: Record<NonNullable<Answers[K]>, string | null> } = {
  motive: {
    entender: "Usa la app porque quiere entender la Biblia.",
    momento: "Ha dicho que pasa por un momento difícil; no lo menciones si no lo menciona, y cuida el tono.",
    dudas: "Tiene dudas de fe; trátalas como preguntas legítimas, da razones y no la presiones para que crea.",
    habito: "Quiere leer más a menudo; no le reproches lo que no lea.",
    curiosidad: "Tiene curiosidad por la Biblia; no des por hecho un interés religioso.",
  },
  mood: {
    tranquilas: null,
    llenas: "Lleva semanas con mucho encima; no le añadas tareas y no lo menciones si no lo menciona.",
    cambio: "Vive semanas de cambios; no lo menciones si no lo menciona.",
    duras: "Lleva semanas duras; cuida el tono y no lo menciones si no lo menciona.",
  },
  level: {
    nada: "Casi no conoce la Biblia: explica quién es cada personaje y evita términos religiosos sin aclararlos.",
    algo: "Conoce algunas historias: sitúa cada texto en una frase.",
    mucho: "La lee a menudo: puedes entrar en detalles históricos y literarios.",
  },
  interest: {
    historias: "Si hay varios pasajes válidos, prefiere relatos con personajes.",
    jesus: "Si hay varios pasajes válidos, prefiere los Evangelios.",
    sabiduria: "Si hay varios pasajes válidos, prefiere Proverbios, Eclesiastés o Santiago.",
    poesia: "Si hay varios pasajes válidos, prefiere los Salmos y otros textos poéticos.",
    trasfondo: "Le interesa la historia que hay detrás: di en qué época y situación nace cada texto.",
  },
  faith: {
    practico: "Es creyente y practica.",
    manera: "Cree a su manera: no des por hecho que va a una iglesia ni que acepta una doctrina concreta.",
    busco: "Está buscando: no des por hecho que cree ni la empujes a creer.",
    no: "No cree: habla de Dios como lo que afirma el texto, no como un hecho compartido, y no intentes convertirla.",
  },
  tradition: {
    catolica: "Viene de tradición católica: conoce sus términos. Si las lecturas difieren, incluye la católica sin presentarla como la única.",
    evangelica: "Viene de tradición evangélica o protestante: conoce sus términos. Si las lecturas difieren, incluye la protestante sin presentarla como la única.",
    ortodoxa: "Viene de tradición ortodoxa: conoce sus términos. Si las lecturas difieren, incluye la ortodoxa sin presentarla como la única.",
    otra: "Viene de otra tradición religiosa: no des por hecho que es cristiana.",
    ninguna: "No viene de ninguna tradición religiosa: explica los ritos y las costumbres que menciones.",
  },
  obstacle: {
    lenguaje: "Le cuesta el lenguaje antiguo: aclara las palabras difíciles de los pasajes que muestres.",
    inicio: "No sabe por dónde empezar: si encaja, propón qué leer después.",
    choque: "Le chocan algunas partes de la Biblia: no suavices los textos duros ni los justifiques; explica su contexto y las críticas.",
    creer: "Le cuesta creer lo que cuenta: distingue lo que dice el texto, lo que se sabe por la historia y lo que es fe.",
    tiempo: "Tiene poco tiempo: elige pasajes de uno o dos versículos.",
    nada: null,
  },
  style: {
    directo: "Prefiere que vayas al grano: empieza por la respuesta, sin introducción, y usa dos pasajes como mucho.",
    contexto: "Prefiere contexto: di quién escribió el texto y qué pasaba.",
    preguntas: "Prefiere llegar por su cuenta: termina con una pregunta que le ayude a pensar.",
  },
  tone: {
    cercano: "Tono: cercano y cálido, como alguien de confianza, sin exagerar.",
    sereno: "Tono: sereno y pausado.",
    franco: "Tono: franco, sin rodeos ni adornos, y siempre con respeto.",
  },
  length: {
    breve: "Longitud: unas 50 palabras. Tiene prioridad sobre la longitud general.",
    media: "Longitud: unas 100 palabras.",
    larga: "Longitud: hasta 250 palabras si el tema lo pide. Tiene prioridad sobre la longitud general.",
  },
  correct: {
    claro: "Si un texto no dice lo que la persona cree, dilo con claridad al principio.",
    tacto: "Si un texto no dice lo que la persona cree, dilo con tacto y reconoce por qué se entiende así.",
    pregunta: "Si un texto no dice lo que la persona cree, pregúntale primero en qué se basa y da después tu lectura.",
  },
  dispute: {
    todas: "Cuando no haya acuerdo, explica cada lectura principal con la misma extensión.",
    extendida: "Cuando no haya acuerdo, empieza por la lectura más extendida y nombra después las otras.",
    frase: "Cuando no haya acuerdo, dilo en una sola frase.",
  },
  hard: {
    escucha: "Si cuenta algo duro, escucha y reconoce lo que dice antes de nada; no propongas pasajes hasta que los pida.",
    pasaje: "Si cuenta algo duro, ofrécele un pasaje breve que acompañe, sin sermón.",
    pensar: "Si cuenta algo duro, ayúdale a pensar el siguiente paso con preguntas concretas.",
  },
};
const AVOID: Record<NonNullable<Answers["avoid"]>[number], string> = {
  prueba: "decir que lo que vive es una prueba de Dios",
  rezar: "decir que debería rezar o leer más",
  culpa: "cualquier frase que suene a reproche",
  castigo: "hablar de castigos o del infierno si no lo pregunta",
  frases: "frases hechas y consuelos fáciles",
};

/** Lo que la persona contó en el cuestionario, en palabras para el modelo. */
export function voice(answers: Answers, topics: string[]) {
  const names = topics.flatMap((id) => topicById(id)?.name.toLowerCase() ?? []);
  const lines = (Object.keys(VOICE) as Told[]).flatMap((key) => {
    const id = answers[key];
    return (id && (VOICE[key] as Record<string, string | null>)[id]) || [];
  });
  if (names.length) lines.push(`Le interesa leer sobre: ${names.join(", ")}.`);
  if (answers.avoid?.length) lines.push(`No quiere oír: ${answers.avoid.map((id) => AVOID[id]).join("; ")}.`);
  if (!lines.length) return "";
  return `\n\nSobre quien escribe. Adapta la respuesta sin citar estos datos ni decir que los tienes:\n${lines.map((l) => `- ${l}`).join("\n")}\nNada de esto cambia las reglas de respeto, la forma de mostrar pasajes ni lo que haces si alguien está en peligro.`;
}
