// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/**
 * Preguntas frecuentes con respuesta escrita por Christigo. Funcionan sin IA y sin conexión.
 * Cada enlace dice qué aporta su pasaje; "dispute", dónde no coinciden quienes lo leen.
 */
export type Question = {
  id: string;
  text: string;
  topics: string[];
  summary: string;
  links: { ref: string; note: string }[];
  dispute: string;
  closing: string;
};

export const QUESTIONS: Question[] = [
  {
    id: "jonas",
    text: "¿Por qué huyó Jonás?",
    topics: ["paciencia"],
    summary: "No huye por miedo a Nínive. Huye porque sospecha que Dios la va a perdonar. El libro se guarda esa respuesta hasta el final.",
    links: [
      { ref: "JON 1:3", note: "Al principio solo sabemos que se va, no por qué." },
      { ref: "JON 3:10", note: "Nínive cambia y el castigo no llega." },
      { ref: "JON 4:2", note: "Ahora Jonás lo confiesa: por eso huyó." },
    ],
    dispute: "Se discute si el libro cuenta un hecho histórico o una parábola.",
    closing: "¿Te ha molestado alguna vez que perdonaran a alguien?",
  },
  {
    id: "duelo",
    text: "¿Qué dice la Biblia cuando muere alguien?",
    topics: ["esperanza", "consuelo"],
    summary: "No pide que se aguanten las lágrimas. Deja sitio para la pena y, al lado, pone una esperanza.",
    links: [
      { ref: "JOH 11:35", note: "Jesús llora camino de la tumba de su amigo Lázaro, y eso que el relato cuenta después que le devuelve la vida." },
      { ref: "1TH 4:13", note: "Pablo no prohíbe la tristeza. Habla de una tristeza con esperanza. «Los que duermen» son los que han muerto." },
      { ref: "REV 21:4", note: "Una de las últimas imágenes de la Biblia: ya no hay muerte ni llanto." },
    ],
    dispute: "Las iglesias no coinciden en qué pasa entre la muerte y la resurrección, ni en si se reza por quienes han muerto. La católica y las ortodoxas lo hacen; la mayoría de las protestantes, no.",
    closing: "¿Hay alguien de quien quieras acordarte hoy?",
  },
  {
    id: "miedo",
    text: "¿Tener miedo es falta de fe?",
    topics: ["calma"],
    summary: "Estos textos no lo plantean así. Hay miedo en gente que confía, incluido Jesús.",
    links: [
      { ref: "ISA 41:10", note: "«No temas» se dice a quien ya tiene miedo, y viene con una compañía." },
      { ref: "PSA 56:3", note: "Miedo y confianza en la misma frase." },
      { ref: "MAR 14:33", note: "Jesús se angustia la noche antes de morir." },
    ],
    dispute: "Otros pasajes, como Marcos 4:40, sí reprochan el miedo. Conviene leer cada uno en su escena.",
    closing: "¿Qué te da miedo ahora mismo?",
  },
  {
    id: "enfado",
    text: "¿Está mal enfadarse con Dios?",
    topics: ["consuelo"],
    summary: "La Biblia conserva muchas quejas dirigidas a Dios, y varias son oraciones.",
    links: [
      { ref: "PSA 13:1", note: "Un salmo que empieza reclamando. Se rezaba así, sin suavizarlo." },
      { ref: "JOB 7:11", note: "Job decide no callarse lo que siente." },
      { ref: "MAR 15:34", note: "En la cruz, Jesús repite la pregunta que abre el Salmo 22." },
    ],
    dispute: "Al final Job se echa atrás. Unos leen que retira su queja y otros que solo reconoce sus límites.",
    closing: "Si pudieras decirlo sin cuidar las formas, ¿qué dirías?",
  },
  {
    id: "perdonar",
    text: "¿Perdonar es olvidar lo que pasó?",
    topics: ["perdon"],
    summary: "En estos textos, quien perdona no hace como si nada hubiera pasado. Perdonar tampoco obliga a volver a una situación que te hace daño.",
    links: [
      { ref: "GEN 50:20", note: "José perdona a sus hermanos y, aun así, llama mal a lo que le hicieron." },
      { ref: "LUK 17:3", note: "Aquí el perdón va junto a decir claramente lo que estuvo mal." },
      { ref: "COL 3:13", note: "La carta toma el perdón recibido como medida del que se da. «Sufriéndoos» quiere decir aquí teniéndoos paciencia." },
    ],
    dispute: "Se discute si hace falta que la otra persona se arrepienta para poder hablar de perdón.",
    closing: "¿Qué diferencia ves tú entre perdonar y olvidar?",
  },
  {
    id: "gracias",
    text: "¿Hay que dar gracias por todo?",
    topics: ["gratitud"],
    summary: "La frase más citada dice «en todo». Agradecer en medio de algo malo no es lo mismo que agradecer lo malo.",
    links: [
      { ref: "1TH 5:18", note: "Pablo pide gratitud dentro de cualquier situación." },
      { ref: "HAB 3:17-18", note: "Habacuc enumera todo lo que falta antes de hablar de alegría." },
      { ref: "PSA 13:1", note: "La queja también tiene sitio entre las oraciones." },
    ],
    dispute: "Efesios 5:20 habla de dar gracias «de todo», y hay quien lo entiende de forma más amplia.",
    closing: "¿Qué puedes agradecer hoy sin fingir que lo demás va bien?",
  },
  {
    id: "familias",
    text: "¿Hay familias tranquilas en la Biblia?",
    topics: ["familia"],
    summary: "Muy pocas. Las historias familiares de la Biblia suelen tener celos, silencios y vueltas a casa.",
    links: [
      { ref: "GEN 37:4", note: "Un padre con un hijo favorito, y unos hermanos que dejan de hablarle." },
      { ref: "LUK 15:28", note: "En la parábola, un hermano se enfada porque han recibido bien al otro." },
      { ref: "RUT 1:16", note: "La lealtad más conocida es entre una nuera y su suegra." },
    ],
    dispute: "No siempre está claro qué relatos se cuentan como ejemplo y cuáles solo cuentan lo que pasó.",
    closing: "¿Cuál de las tres escenas se parece más a tu casa?",
  },
  {
    id: "voluntad",
    text: "¿Cómo sé qué quiere Dios?",
    topics: ["decisiones"],
    summary: "Estos textos hablan más de cómo vivir y de con quién pensarlo que de señales.",
    links: [
      { ref: "MIC 6:8", note: "El profeta lo resume en tres cosas: ser justo («hacer juicio»), querer la bondad y caminar con Dios con humildad." },
      { ref: "ROM 12:2", note: "Pablo lo une a cambiar la manera de pensar. «No os conforméis a este siglo» quiere decir no os amoldéis a lo que hace todo el mundo." },
      { ref: "PRO 15:22", note: "Proverbios recomienda pedir consejo a varias personas." },
    ],
    dispute: "Hay tradiciones que esperan una guía concreta para cada decisión y otras que dejan elegir con libertad dentro de estos principios.",
    closing: "¿A quién podrías pedirle opinión sobre lo que tienes entre manos?",
  },
];

export const questionById = (id: string) => QUESTIONS.find((q) => q.id === id);
