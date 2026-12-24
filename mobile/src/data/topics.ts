// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/** "title" lo llevan los tres primeros de cada tema, que son los que pueden salir en el camino. */
export type Passage = { ref: string; title?: string; note: string };
export type Topic = {
  id: string;
  name: string;
  hint: string;
  passages: Passage[];
  questions: string[];
};

// "note" da contexto del pasaje. No interpreta la vida de quien lee ni le atribuye culpas.
export const TOPICS: Topic[] = [
  {
    id: "calma",
    name: "Calma",
    hint: "Días con prisa o preocupación",
    passages: [
      { ref: "PHI 4:6-7", title: "Una carta desde la cárcel", note: "Pablo escribe esta carta estando preso, y aun así es una de las más serenas que se conservan de él." },
      { ref: "MAT 6:34", title: "El día de mañana", note: "Jesús acaba de hablar de la comida y el vestido, las preocupaciones más comunes de quienes le escuchaban." },
      { ref: "PSA 23:1-4", title: "El pastor y su rebaño", note: "El salmo parte de una escena corriente en su época: un pastor que busca pasto y agua para su rebaño." },
      { ref: "1PE 5:7", note: "La carta se dirige a comunidades pequeñas de Asia Menor que vivían en minoría." },
      { ref: "PSA 46:1-3", note: "El salmo imagina la tierra y el mar en pleno desorden, y justo ahí habla de refugio." },
      { ref: "ISA 41:10", note: "Esta parte de Isaías habla a un pueblo marcado por el exilio en Babilonia." },
      { ref: "JOH 14:27", note: "Jesús se está despidiendo de sus discípulos durante la última cena." },
    ],
    questions: [
      "¿Qué parte de hoy depende de ti y qué parte puede esperar?",
      "¿Qué te ayudó la última vez que recuperaste la calma?",
      "¿A quién podrías contarle lo que te ronda la cabeza?",
    ],
  },
  {
    id: "paciencia",
    name: "Paciencia",
    hint: "Con los demás y contigo",
    passages: [
      { ref: "JAM 1:19-20", title: "Escuchar antes de hablar", note: "Santiago escribe consejos breves y prácticos, muy cercanos al estilo de Proverbios." },
      { ref: "ROM 12:12", title: "Constancia", note: "Forma parte de una lista de actitudes para la vida en comunidad." },
      { ref: "PRO 15:1", title: "Una respuesta suave", note: "Muchos proverbios se fijan en el efecto de las palabras durante una discusión." },
      { ref: "GAL 6:9", note: "Pablo usa la imagen de la siembra: entre plantar y recoger siempre pasa un tiempo." },
      { ref: "ECC 7:8", note: "Eclesiastés observa la vida con distancia y desconfía de las conclusiones rápidas." },
      { ref: "COL 3:12-13", note: "La carta compara estas actitudes con la ropa: algo que uno se pone cada día." },
    ],
    questions: [
      "¿Qué cambiaría hoy si respondieras diez segundos más tarde?",
      "¿En qué estás avanzando aunque todavía no se note?",
      "¿Con quién te gustaría ir más despacio?",
    ],
  },
  {
    id: "gratitud",
    name: "Gratitud",
    hint: "Para fijarse en lo bueno",
    passages: [
      { ref: "1TH 5:16-18", title: "Dar gracias en todo", note: "Suele considerarse una de las cartas más antiguas de Pablo. Termina con frases muy cortas, como esta." },
      { ref: "PSA 103:1-2", title: "No olvidar lo bueno", note: "Quien reza aquí se habla a sí mismo: se invita a no olvidar." },
      { ref: "PSA 118:24", title: "El día de hoy", note: "Este salmo se cantaba en celebraciones comunitarias." },
      { ref: "PSA 100:4-5", note: "Es un canto para entrar en el templo, con imágenes de puertas y atrios." },
      { ref: "JAM 1:17", note: "Santiago habla del \u201cPadre de las luces\u201d, una expresión que recuerda al sol y a los astros." },
      { ref: "LUK 17:15-16", note: "De los diez enfermos curados en el relato, el que vuelve es samaritano, un extranjero." },
    ],
    questions: [
      "¿Qué detalle pequeño de ayer te gustaría no olvidar?",
      "¿A quién le debes un gracias sencillo?",
      "¿Qué cosa cotidiana echarías de menos si faltara?",
    ],
  },
  {
    id: "perdon",
    name: "Perdón",
    hint: "Pedirlo, darlo o recibirlo",
    passages: [
      { ref: "LUK 15:20", title: "El padre que sale corriendo", note: "En la parábola, el padre corre hacia el hijo antes de que este termine su disculpa." },
      { ref: "EPH 4:32", title: "Tratarse con bondad", note: "Cierra una serie de consejos sobre cómo hablarse y tratarse." },
      { ref: "MAT 18:21-22", title: "¿Cuántas veces perdonar?", note: "Pedro propone un límite que ya le parecía generoso. La respuesta deja de contar." },
      { ref: "PSA 103:12", note: "El salmo busca la mayor distancia imaginable: del oriente al occidente." },
      { ref: "1JO 1:9", note: "La carta habla a una comunidad que discutía sobre cómo vivir su fe." },
      { ref: "GEN 50:20", note: "José habla a los hermanos que lo vendieron, muchos años después." },
    ],
    questions: [
      "¿Hay algo que ya podrías soltar?",
      "¿Qué necesitarías para dar un primer paso, aunque sea pequeño?",
      "¿Te tratas con la misma comprensión que ofreces a otras personas?",
    ],
  },
  {
    id: "esperanza",
    name: "Esperanza",
    hint: "Cuando toca esperar",
    passages: [
      { ref: "ROM 15:13", title: "Una bendición de Pablo", note: "Es una bendición con la que Pablo empieza a cerrar su carta más larga." },
      { ref: "JER 29:11", title: "Carta a los deportados", note: "Viene de una carta a personas deportadas a Babilonia, a las que también se avisa de una espera larga." },
      { ref: "LAM 3:22-23", title: "Nuevo cada mañana", note: "Está en el centro de un libro que llora la destrucción de Jerusalén." },
      { ref: "ISA 40:31", note: "El versículo anterior reconoce que hasta los jóvenes se cansan." },
      { ref: "ROM 8:38-39", note: "Pablo enumera todo lo que se le ocurre para decir que nada queda fuera." },
      { ref: "PSA 27:13-14", note: "El salmo pasa de la confianza al miedo y vuelve, como suele pasar en la vida real." },
    ],
    questions: [
      "¿Qué te sostiene mientras esperas?",
      "¿Qué señal pequeña de que algo mejora has visto esta semana?",
      "¿Qué te gustaría empezar, aunque el resultado tarde?",
    ],
  },
  {
    id: "familia",
    name: "Familia y amistad",
    hint: "Las personas que te rodean",
    passages: [
      { ref: "RUT 1:16", title: "Rut se queda", note: "Rut se lo dice a su suegra, Noemí, cuando podía haberse vuelto a su tierra." },
      { ref: "1CO 13:4-7", title: "Cómo es el amor", note: "Suele leerse en bodas, aunque Pablo lo escribió para una comunidad dividida. \u201cCaridad\u201d traduce aquí la palabra griega para amor." },
      { ref: "PSA 133:1", title: "Vivir en armonía", note: "Es un canto de peregrinación, para quienes viajaban juntos a Jerusalén." },
      { ref: "PRO 17:17", note: "Proverbios valora la amistad por lo que hace en los días difíciles." },
      { ref: "DEU 6:6-7", note: "Imagina la enseñanza en momentos normales: en casa, de camino, al acostarse." },
      { ref: "ECC 4:9-10", note: "El autor razona con un ejemplo muy concreto: dos personas que caminan y una tropieza." },
    ],
    questions: [
      "¿A quién te apetece escribir hoy?",
      "¿Quién ha estado contigo en un día difícil?",
      "¿Qué momento cotidiano con los tuyos quieres cuidar?",
    ],
  },
  {
    id: "consuelo",
    name: "Consuelo",
    hint: "En la pérdida o la tristeza",
    passages: [
      { ref: "PSA 34:18", title: "Cerca de quien sufre", note: "El salmo no pide a nadie que deje de estar triste. Habla de cercanía." },
      { ref: "MAT 5:4", title: "Los que lloran", note: "Es la segunda bienaventuranza, al comienzo del Sermón del monte." },
      { ref: "2CO 1:3-4", title: "Consolar a otros", note: "Pablo abre la carta hablando de dificultades propias, no solo ajenas." },
      { ref: "REV 21:4", note: "Es una de las últimas imágenes de la Biblia." },
      { ref: "JOH 11:35", note: "Jesús está ante la tumba de su amigo Lázaro. Es uno de los versículos más breves de la Biblia." },
      { ref: "ECC 3:1-4", note: "El poema pone el llanto y la risa uno al lado del otro, cada uno con su tiempo." },
    ],
    questions: [
      "¿Qué recuerdo te hace bien hoy?",
      "¿Con quién puedes estar sin tener que aparentar?",
      "¿Qué cuidado sencillo puedes darte esta tarde?",
    ],
  },
  {
    id: "decisiones",
    name: "Decisiones",
    hint: "Para pensar con claridad",
    passages: [
      { ref: "JAM 1:5", title: "Pedir sabiduría", note: "Santiago presenta la sabiduría como algo que se puede pedir sin vergüenza." },
      { ref: "PRO 3:5-6", title: "Un camino recto", note: "Son consejos de un padre a un hijo, con la vida descrita como un camino." },
      { ref: "PSA 119:105", title: "Luz para el siguiente paso", note: "Una lámpara de aceite alumbraba solo los siguientes pasos, no el camino entero." },
      { ref: "PRO 15:22", note: "Proverbios insiste varias veces en pedir consejo antes de actuar." },
      { ref: "MIC 6:8", note: "El profeta resume en tres verbos una discusión sobre ofrendas y rituales." },
      { ref: "1KI 3:9", note: "Salomón acaba de empezar a reinar y pide criterio para juzgar." },
    ],
    questions: [
      "¿Cuál es el siguiente paso, aunque no veas el camino entero?",
      "¿A quién podrías pedir consejo?",
      "¿Qué opción se parece más a la persona que quieres ser?",
    ],
  },
];

export const TOPIC_IDS = TOPICS.map((t) => t.id);
export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
