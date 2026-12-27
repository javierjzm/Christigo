// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/**
 * Preguntas difíciles sobre la fe: si es verdad, qué dice la ciencia, qué textos chocan. Cada ficha sirve para
 * dos cosas. En la app es una respuesta ya escrita, sin IA. En el servidor se añade a las instrucciones de la IA
 * cuando alguien pregunta por ese tema (src/lib/debates.ts).
 * Se explica desde la fe cristiana, con sus mejores razones, y se cuenta la objeción como la contaría quien la
 * sostiene. Nada se da por demostrado. Cada dato sale de las fuentes que se citan.
 */
export type Debate = {
  id: string;
  text: string;
  /** Cuándo viene al caso. Se compara con la pregunta en minúsculas y sin tildes. Cada patrón que encaja suma uno. */
  match: RegExp[];
  /** Lo que se contesta, en dos o tres frases. */
  summary: string;
  /** Las mejores razones de quien cree. */
  reasons: string[];
  /** La objeción más fuerte y lo que se responde. */
  objection: string;
  reply: string;
  /** Lo que nadie ha cerrado o en lo que las iglesias no coinciden. */
  open: string;
  links: { ref: string; note: string }[];
  sources: string[];
};

export const DEBATES: Debate[] = [
  {
    id: "dios-existe",
    text: "¿Dios existe?",
    match: [
      /\b(existe|existencia de|existiera|hay) (un |algun )?dios\b/, /\bdios (no )?(existe|existiera|es real|es verdad)\b/, /\bprueba\w* (de |de la existencia de |de que )(que )?(dios|haya (un )?dios|existe)/,
      /\b(soy|eres|un|una|los) (ate[oa]s?|agnostic[oa]s?)\b/, /\bateismo\b/, /\bdemuestra\w* (que |a )dios\b/,
    ],
    summary: "La fe cristiana responde que sí, y tiene buenas razones. No es algo que se demuestre como una suma: se parece más a reunir indicios y ver qué explicación encaja mejor.",
    reasons: [
      "Todo lo que conocemos podría no haber existido y depende de otra cosa. Que haya algo en lugar de nada pide una explicación. Quien cree llama Dios a lo que no depende de nada más.",
      "Las leyes de la física tienen valores que permiten la vida. Con cambios pequeños en algunos no habría estrellas ni química. A mucha gente eso le hace pensar en una intención.",
      "Sentimos que hay cosas malas de verdad, y no solo mal vistas. Si el bien es más que una opinión, tiene que apoyarse en algo.",
    ],
    objection: "Quien no cree contesta que no saber por qué hay algo no lleva a Dios. También que podría haber muchos universos y este ser uno de los que permiten la vida. Y que tanto sufrimiento encaja mal con un Dios bueno.",
    reply: "Quien cree responde que muchos universos también pedirían una explicación. Sobre el sufrimiento, reconoce que es una pregunta seria y no la da por cerrada.",
    open: "Para quien cree, los argumentos hacen razonable pensar en un creador, pero no obligan a nadie. Llegar de ahí al Dios de Jesús es un paso más, y ese paso es de confianza.",
    links: [
      { ref: "PSA 19:1", note: "Quien escribe mira el cielo y ve una obra, no una casualidad." },
      { ref: "ROM 1:20", note: "Pablo piensa que el mundo ya dice algo de quien lo hizo." },
      { ref: "HEB 11:1", note: "«Demostración» suele traducirse hoy como convicción: fiarse de lo que no se ve." },
    ],
    sources: ["Tomás de Aquino, «Suma teológica» I, 2, 3", "Stanford Encyclopedia of Philosophy: «Cosmological Argument», «Fine-Tuning» y «Atheism and Agnosticism»"],
  },
  {
    id: "origen",
    text: "¿El Big Bang deja a Dios sin sitio?",
    match: [/\bbig ?bang\b/, /\borigen del (universo|mundo)\b/, /\bquien (creo|hizo) a dios\b/, /\bde donde (salio|viene|sale) (dios|el universo|todo)\b/, /\b(universo|todo) (salio|surgio|viene) de la nada\b/, /\bpor que hay algo\b/],
    summary: "No. El Big Bang describe cómo se ha expandido el universo desde un estado muy denso y caliente, hace unos 13.800 millones de años. No dice por qué hay un universo.",
    reasons: [
      "Uno de los padres de la idea fue Georges Lemaître, físico y sacerdote católico. En 1927 publicó que el universo se expande y en 1931 propuso que empezó en un «átomo primitivo».",
      "La pregunta de por qué existen las leyes de la física no se contesta con esas mismas leyes.",
      "La Biblia empieza diciendo que el mundo tiene un origen y que es bueno. No da una fecha ni explica un mecanismo.",
    ],
    objection: "Hay modelos en los que el universo no tuvo un primer instante, o surge de un estado cuántico sin que nadie intervenga. Y si todo necesita una causa, ¿quién creó a Dios?",
    reply: "La tradición cristiana no dice que todo necesite una causa, sino lo que podría no existir. Un universo sin primer instante seguiría sin explicar por qué está ahí. Tomás de Aquino ya creía que la razón sola no podía probar que el mundo tuviera un comienzo.",
    open: "No sabemos qué pasó en los primeros instantes ni si hubo un antes. El propio Lemaître pedía no usar su teoría como prueba de Dios.",
    links: [
      { ref: "GEN 1:1", note: "La primera frase dice quién, no cómo." },
      { ref: "HEB 11:3", note: "Lo que se ve viene de algo que no se ve. Se presenta como fe." },
      { ref: "JOB 38:4", note: "Dios le recuerda a Job que no estaba allí para verlo." },
    ],
    sources: ["Agencia Espacial Europea, misión Planck", "Georges Lemaître, «Nature» 127 y 128, 1931", "Tomás de Aquino, «Suma teológica» I, 46, 2"],
  },
  {
    id: "ciencia",
    text: "¿La ciencia ha demostrado que Dios no existe?",
    match: [/\bciencia\b/, /\bcientific[oa]s?\b/, /\bgalileo\b/],
    summary: "No. La ciencia estudia cómo funciona la naturaleza. Si hay alguien detrás de ella es otra pregunta, y entre quienes se dedican a la ciencia hay creyentes y no creyentes.",
    reasons: [
      "Parte de la ciencia moderna la hicieron personas creyentes: Kepler, Newton, Faraday o Mendel, que era fraile agustino.",
      "Que el universo se pueda entender con matemáticas es, para quien cree, una pista y no una casualidad.",
      "Explicar cómo ocurre una cosa no dice si alguien la quiso. El físico y sacerdote John Polkinghorne ponía este ejemplo: el agua hierve porque el fuego la calienta, y también porque alguien quiere un té.",
    ],
    objection: "Cuanto más explica la ciencia, menos falta hace Dios. El rayo, las enfermedades o el origen de las especies ya tienen una explicación natural. Además, la fe suele ser menos común entre científicos que en el resto de la gente.",
    reply: "Quien cree está de acuerdo en no meter a Dios en los huecos que la ciencia aún no explica. Para el cristianismo, Dios no es la pieza que falta, sino la razón de que haya algo que estudiar.",
    open: "El juicio a Galileo, en 1633, fue un conflicto real. Los historiadores de hoy no ven una guerra constante entre ciencia y fe, sino una relación larga, con épocas buenas y malas.",
    links: [
      { ref: "PRO 25:2", note: "«Palabra» quiere decir aquí asunto. Investigar aparece como algo digno de un rey." },
      { ref: "PSA 19:1", note: "Mirar el cielo aparece como una manera de aprender." },
      { ref: "COL 1:17", note: "Habla de Cristo. No lo presenta como una pieza del mundo, sino como quien lo sostiene." },
    ],
    sources: ["John Hedley Brooke, «Science and Religion: Some Historical Perspectives», 1991", "Pew Research Center, «Scientists and Belief», 2009", "Elaine Howard Ecklund, «Science vs. Religion», 2010"],
  },
  {
    id: "genesis",
    text: "¿El Génesis choca con la ciencia?",
    match: [/\b(seis|siete|6|7) dias\b/, /\bgenesis\b.*\b(ciencia|literal|verdad|mito|cientific|real)/, /\b(ciencia|literal|mito)\b.*\bgenesis\b/, /\bedad de la tierra\b/, /\bdinosaurios?\b/, /\btierra joven\b/, /\bcreacionis\w+/],
    summary: "Depende de cómo se lea. Si se toma como un informe de seis días de veinticuatro horas, sí. Muchos cristianos, antiguos y actuales, leen ahí otra cosa: quién hizo el mundo y para qué.",
    reasons: [
      "A comienzos del siglo V, san Agustín ya pensaba que esos días no eran días corrientes. Y pedía no defender como fe lo que la razón y la experiencia desmienten.",
      "El texto está muy ordenado: tres días preparan los espacios y otros tres los llenan. El sol aparece el cuarto día, después de la luz. Parece un orden de ideas, no un reloj.",
      "En relatos de pueblos vecinos el mundo nace de una pelea entre dioses. Aquí nace de una palabra, y el sol y la luna no son dioses, solo lumbreras.",
    ],
    objection: "Durante siglos mucha gente lo leyó al pie de la letra, y parece que la lectura cambia solo cuando la ciencia obliga. Si esto no pasó así, ¿por qué fiarse del resto?",
    reply: "Hubo lecturas no literales muchos siglos antes de la geología. Y la Biblia es una biblioteca: tiene poemas, leyes, cartas y relatos, y cada texto pide leerse como lo que es. Un poema no miente por no ser una crónica.",
    open: "Hay cristianos que defienden una Tierra de unos miles de años. La ciencia calcula unos 4.500 millones de años para la Tierra. Tampoco hay acuerdo sobre cómo entender a Adán y Eva.",
    links: [
      { ref: "GEN 1:3", note: "La luz llega el primer día." },
      { ref: "GEN 1:16", note: "El sol y la luna no aparecen hasta el cuarto, y sin nombre propio." },
      { ref: "2PE 3:8", note: "Una carta del Nuevo Testamento avisa de que el tiempo de Dios no se mide como el nuestro." },
    ],
    sources: ["Agustín de Hipona, «Interpretación literal del Génesis» I, 19 y IV", "John H. Walton, «The Lost World of Genesis One», 2009", "Servicio Geológico de Estados Unidos, «Age of the Earth»"],
  },
  {
    id: "evolucion",
    text: "¿Se puede creer en Dios y en la evolución?",
    match: [/\bevolucion(ismo)?\b/, /\bdarwin\b/, /\b(del|de un|al|de los) monos?\b/, /\badan y eva\b.*\b(existi|real|verdad|ciencia|adn)/],
    summary: "Sí, y lo hacen muchos cristianos. La evolución explica cómo han cambiado los seres vivos. No dice si alguien quiso que hubiera vida.",
    reasons: [
      "Juan Pablo II dijo en 1996 que la evolución es «más que una hipótesis». La Iglesia católica la ve compatible con la fe si no se niega que Dios guía la creación y crea el alma de cada persona.",
      "Francis Collins, que dirigió el Proyecto Genoma Humano, es cristiano evangélico y la defiende.",
      "Crear poco a poco, por medio de la naturaleza, también es crear. En el Génesis Dios dice «produzca la tierra seres vivientes».",
    ],
    objection: "La evolución avanza con mutaciones al azar y con muchísima muerte. Cuesta verla como el plan de alguien bueno, y el ser humano parece una rama más.",
    reply: "En biología, «al azar» quiere decir que una mutación no aparece porque le convenga al ser vivo. No dice si el conjunto tiene un propósito. El dolor de los animales sí es una pregunta difícil, y muchos creyentes lo reconocen.",
    open: "Hay cristianos que rechazan la evolución. La comunidad científica la da por bien establecida: los fósiles y el ADN apuntan en la misma dirección.",
    links: [
      { ref: "GEN 1:24", note: "La tierra toma parte en la creación." },
      { ref: "GEN 2:7", note: "El ser humano sale del polvo de la tierra, como los animales salen de la tierra, y recibe el aliento de Dios." },
      { ref: "PSA 139:13", note: "Donde pone «cubrísteme», hoy suele traducirse «me tejiste». Decir eso no quita nada a lo que explica la biología." },
    ],
    sources: ["Juan Pablo II, mensaje a la Academia Pontificia de las Ciencias, 22 de octubre de 1996", "Francis Collins, «The Language of God», 2006", "National Academy of Sciences, «Science, Evolution, and Creationism», 2008"],
  },
  {
    id: "mal",
    text: "¿Por qué permite Dios el sufrimiento?",
    match: [
      /\b(por que|como) (dios )?(permit\w+|deja|consiente)\b.*\b(sufr|mal\b|dolor|guerra|muer|cancer|hambre|enferm|injustici)/, /\bdios (es|fuera|fuese) (tan )?buen[oa]?\b/, /\bdios (permite|deja que|consiente)\b/,
      /\b(por que|para que) (hay|existe|existen)\b.*\b(sufrimiento|mal\b|maldad|dolor|guerras?|hambre|enfermedades)/, /\b(ninos?|bebes?|inocentes?) (que )?(sufr|muer|enferm|con cancer)/, /\b(muer\w+|sufr\w+|enferm\w+) (los |las |tantos )?(ninos?|bebes?|inocentes?)\b/, /\bproblema del mal\b/, /\bdonde estaba dios\b/,
    ],
    summary: "Es la pregunta más dura que se le puede hacer a la fe, y la Biblia no la esquiva. No da una explicación única. Ofrece razones parciales y, sobre todo, un Dios que en Jesús también sufrió.",
    reasons: [
      "Una parte del mal viene de la libertad. Poder querer de verdad incluye poder hacer daño.",
      "Que no veamos un motivo no significa que no lo haya. El libro de Job va por ahí: nadie lo ve todo.",
      "Para la fe cristiana, en la cruz Dios no mira el dolor desde fuera: lo pasa. Y la última palabra es la resurrección.",
    ],
    objection: "La libertad no explica un terremoto ni el cáncer de un niño. Un Dios que todo lo puede lo evitaría, y hay sufrimientos que no parecen servir para nada.",
    reply: "Muchos filósofos, también no creyentes, admiten que el mal no prueba que Dios sea imposible. Discuten si lo hace poco probable. Quien cree contesta que la esperanza no borra la pregunta, pero ayuda a vivir con ella.",
    open: "Nadie tiene una respuesta completa, y menos para alguien que está sufriendo. Jesús rechazó que la ceguera de un hombre fuera castigo por un pecado.",
    links: [
      { ref: "JOB 38:4", note: "Job pide una explicación. Dios le contesta con preguntas y no le dice la causa." },
      { ref: "JOH 9:3", note: "Jesús niega que esa ceguera sea un castigo. El final se discute: unos leen un propósito y otros, el anuncio de que va a curarlo." },
      { ref: "ROM 8:18", note: "Pablo no lo explica. Mira hacia lo que espera." },
    ],
    sources: ["Alvin Plantinga, «God, Freedom, and Evil», 1974", "William Rowe, «The Problem of Evil and Some Varieties of Atheism», 1979", "Stanford Encyclopedia of Philosophy, «The Problem of Evil»"],
  },
  {
    id: "milagros",
    text: "¿Son posibles los milagros?",
    match: [/\bmilagros?\b.*\b(posible|existe|real|verdad|creer|cree|ciencia|hoy|inventa|pas[oa])/, /\b(posibles?|reales|verdad|existen|existe|creer|crees|cree|ciencia|ocurren)\b.*\bmilagros?\b/, /\b(camin\w+|and\w+) sobre (las aguas|el agua|el mar)\b.*\b(posible|verdad|real)/],
    summary: "Si Dios existe, sí: quien hizo las leyes de la naturaleza puede hacer algo que ellas solas no harían. Lo que hay que mirar es si hay buenos testimonios de que haya pasado.",
    reasons: [
      "Las leyes de la naturaleza dicen lo que ocurre cuando nada más interviene. No dicen que no pueda intervenir nadie.",
      "En los Evangelios los milagros no son trucos para impresionar. Jesús se niega a hacerlos para quien lo pone a prueba, y la mayoría de las veces curan a alguien.",
      "Su fama llegó fuera del cristianismo. El historiador judío Flavio Josefo dice que hizo «obras sorprendentes». Copistas cristianos retocaron ese pasaje, pero la mayoría de los estudiosos cree que tiene una base auténtica.",
    ],
    objection: "David Hume decía que solo hay que creer un milagro si resulta aún más increíble que el testigo mienta o se equivoque. Y pensaba que ese caso no se ha dado nunca. Y muchas religiones cuentan milagros.",
    reply: "Quien cree contesta que eso decide la respuesta antes de mirar el caso. Si Dios puede actuar, un milagro es raro, pero no imposible. También hay que ser exigente: en Lourdes se han comunicado miles de curaciones y la Iglesia ha reconocido unas setenta.",
    open: "La historia no puede demostrar un milagro como se demuestra una fecha. Puede decir qué contaron los testigos y cuándo.",
    links: [
      { ref: "MAR 8:12", note: "Le piden una señal para ponerlo a prueba y se niega." },
      { ref: "LUK 7:22", note: "Cuando le preguntan quién es, señala a la gente que ha curado." },
      { ref: "JOH 20:31", note: "Juan dice para qué los cuenta: para que se crea." },
    ],
    sources: ["David Hume, «Investigación sobre el entendimiento humano», sección X, 1748", "Flavio Josefo, «Antigüedades judías» XVIII, 63", "Stanford Encyclopedia of Philosophy, «Miracles»", "Santuario de Lourdes, curaciones reconocidas"],
  },
  {
    id: "invento",
    text: "¿Dios es un invento para consolarnos?",
    match: [/\b(dios|religion|religiones|fe|jesus|biblia)\b.*\b(invent\w+|cuentos?|fabula|muleta|opio|engano|mentira|control\w*|amigo imaginario)\b/, /\b(invent\w+|cuento|opio|mentira|engano)\b.*\b(dios|religion|religiones|del pueblo)\b/, /\bfreud\b/, /\bmarx\b/],
    summary: "Que algo consuele no lo hace falso, ni tampoco verdadero. Explicar por qué alguien cree en Dios no contesta si Dios existe.",
    reasons: [
      "El argumento vale en las dos direcciones. También puede haber motivos para preferir que no haya Dios, como no tener que dar cuentas a nadie.",
      "El Dios de la Biblia no siempre es cómodo. Pide perdonar al enemigo y cambiar de vida. A Jeremías, creerle le complicó la existencia.",
      "C. S. Lewis le daba la vuelta: si tenemos hambre, es que existe la comida. Un deseo tan extendido quizá apunte a algo real.",
    ],
    objection: "Freud decía que la religión cumple deseos muy antiguos, como tener un padre que protege. Hoy hay investigadores que la explican por la tendencia de la mente a ver intenciones en todas partes.",
    reply: "Saber cómo nace una creencia no dice si es cierta. También se puede explicar cómo el cerebro ve un árbol, y el árbol está ahí.",
    open: "Entre quienes estudian esa inclinación a creer hay creyentes y no creyentes. Unos piensan que viene de Dios y otros, que es solo un efecto de cómo evolucionó la mente.",
    links: [
      { ref: "JER 20:9", note: "Jeremías quiere dejarlo y no puede. No suena a consuelo inventado." },
      { ref: "MAT 5:44", note: "Una de las peticiones más difíciles de Jesús." },
      { ref: "PSA 42:2", note: "El deseo de Dios, dicho como sed." },
    ],
    sources: ["Sigmund Freud, «El porvenir de una ilusión», original de 1927", "C. S. Lewis, «Mero cristianismo», libro III, original de 1952", "Justin Barrett, «Why Would Anyone Believe in God?», 2004", "Pascal Boyer, «Religion Explained», 2001"],
  },
  {
    id: "silencio",
    text: "Si Dios existe, ¿por qué no se deja ver?",
    match: [/\bdios\b.*\b(se esconde|escondido|no se (deja|muestra|aparece|manifiesta|ve)|calla|silencio|no (me )?(habla|contesta|responde))/, /\b(silencio|ausencia) de dios\b/, /\bpor que no (veo|vemos|siento|sentimos|oigo) a dios\b/, /\bno siento (nada|a dios)\b/],
    summary: "La Biblia también lo pregunta: varios salmos reprochan a Dios que se esconda. La respuesta cristiana es que sí se ha mostrado, en Jesús, y que deja sitio para buscarlo con libertad.",
    reasons: [
      "Una presencia que nadie pudiera discutir casi obligaría a creer. Pascal escribió que hay luz bastante para quien desea ver y oscuridad bastante para quien no lo desea.",
      "La Biblia no habla solo de saber que Dios existe, sino de fiarse de él. Y la confianza suele crecer con el trato.",
      "Para el cristianismo, Dios se ha dejado ver en una persona y en cómo vivió, más que en una señal en el cielo.",
    ],
    objection: "El filósofo J. L. Schellenberg responde que hay gente que busca de buena fe y no encuentra. Un Dios que ama, dice, no dejaría a nadie así.",
    reply: "Quien cree contesta que buscar ya puede ser una forma de relación. Y que no sentir nada no significa que no haya nadie: Teresa de Calcuta contó en sus cartas que pasó años así.",
    open: "Nadie sabe por qué a unas personas les resulta fácil creer y a otras no. No es señal de que a quien no cree le falte voluntad.",
    links: [
      { ref: "PSA 13:1", note: "La misma queja, dentro de una oración." },
      { ref: "ISA 45:15", note: "El profeta lo dice tal cual: un Dios que se encubre." },
      { ref: "JOH 14:9", note: "Le piden ver a Dios, y Jesús se señala a sí mismo." },
    ],
    sources: ["Blaise Pascal, «Pensamientos», 1670", "J. L. Schellenberg, «Divine Hiddenness and Human Reason», 1993", "Stanford Encyclopedia of Philosophy, «Hiddenness of God»", "Teresa de Calcuta, «Ven, sé mi luz», original de 2007"],
  },
  {
    id: "oracion",
    text: "¿Sirve de algo rezar?",
    match: [/\b(sirve|sirven|funciona|vale|para que)\b.*\b(rezar|orar|la oracion|las oraciones)\b/, /\b(rezo|oro|rezar|rezado|orado|pido|pedido)\b.*\b(no (me )?(escucha|contesta|responde|oye|pasa nada|cambia|sirve))/, /\bno (me )?(escucha|contesta|responde)\b.*\b(oracion|oraciones|rez|oro\b)/],
    summary: "Para la fe cristiana, sí, aunque no funciona como una máquina. Rezar es hablar con alguien, no apretar un botón. La Biblia cuenta oraciones que no recibieron lo que pedían, también una de Jesús.",
    reasons: [
      "Jesús anima a pedir, y él mismo pide que le aparten el sufrimiento. Acaba así: «no lo que yo quiero, sino lo que tú».",
      "Pablo pide tres veces que se le quite algo que le hacía sufrir. No se lo quitan. Recibe fuerza para llevarlo.",
      "Rezar también cambia a quien reza. Ayuda a poner en palabras lo que se vive y a acordarse de otros.",
    ],
    objection: "En 2006, un estudio con unos 1.800 pacientes operados del corazón no encontró que rezar por ellos mejorara su recuperación. Y si Dios ya sabe lo que necesitamos, ¿para qué pedirlo?",
    reply: "Quien cree responde que una relación no se mide con un experimento. Y que pedir no es informar a Dios, es contar con él.",
    open: "La Biblia da algunas razones, pero no explica cada caso. Que no llegue lo que se pide no siempre quiere decir que se haya rezado mal o con poca fe: le pasó a Pablo y al propio Jesús.",
    links: [
      { ref: "MAR 14:36", note: "Jesús pide otra cosa y no la recibe." },
      { ref: "2CO 12:8-9", note: "Pablo cuenta su propia petición sin cumplir." },
      { ref: "MAT 6:8", note: "Jesús dice que no hace falta convencer a Dios con palabras." },
    ],
    sources: ["Herbert Benson y otros, «American Heart Journal» 151, 2006", "Stanford Encyclopedia of Philosophy, «Petitionary Prayer»"],
  },
  {
    id: "moral",
    text: "¿Hace falta Dios para ser buena persona?",
    match: [/\b(sin|falta|necesit\w+|hace falta)\b.*\b(dios|creer|religion|fe)\b.*\b(buen[oa]s?|bien|moral|etica)\b/, /\b(buen[oa]s?|bien|moral|etica)\b.*\b(sin|falta|necesit\w+) (de |creer en |tener )?(dios|religion|fe)\b/, /\bateo\w*\b.*\bbuen[oa]s?\b/, /\beutifron\b/],
    summary: "No hace falta creer en Dios para ser buena persona, y la Biblia lo reconoce. El cristianismo pregunta otra cosa: en qué se apoya que el bien sea bien de verdad.",
    reasons: [
      "Pablo dice que hay quien no conoce la ley de Moisés y lleva escrito en el corazón lo que pide.",
      "Casi todo el mundo ve que torturar a un niño está mal, lo diga quien lo diga. Si eso es más que un gusto, pide un fundamento. Quien cree lo encuentra en un Dios que es bueno.",
      "La idea de que toda persona vale lo mismo tiene en Europa una raíz cristiana importante: el ser humano hecho a imagen de Dios.",
    ],
    objection: "La evolución ayuda a explicar que cooperemos, y hay filosofías morales sin Dios. El problema viene de Platón. Hoy se plantea así: ¿algo es bueno porque lo manda Dios, o lo manda porque es bueno? Si es lo segundo, el bien no depende de él.",
    reply: "La respuesta clásica es que el bien no es una orden caprichosa ni algo que esté por encima de Dios: es su manera de ser. Y saber cómo aprendimos a cooperar no dice por qué hacerlo cuando no nos conviene.",
    open: "Muchos filósofos defienden que hay verdades morales sin necesidad de Dios. Y creyentes y no creyentes han hecho mucho bien y mucho daño.",
    links: [
      { ref: "ROM 2:14-15", note: "Pablo admite que hay bien fuera de su propia fe." },
      { ref: "GEN 1:27", note: "La dignidad no se gana: viene de origen." },
      { ref: "LUK 10:33", note: "En la parábola, el ejemplo es un samaritano, de un pueblo despreciado por quienes escuchan." },
    ],
    sources: ["Platón, «Eutifrón»", "Stanford Encyclopedia of Philosophy, «Moral Arguments for the Existence of God»", "Tom Holland, «Dominio», original de 2019", "Erik Wielenberg, «Robust Ethics», 2014"],
  },
  {
    id: "muerte",
    text: "¿Hay algo después de la muerte?",
    match: [/\b(despues|mas alla|tras) (de )?(la muerte|morir|muertos?)\b/, /\bvida eterna\b/, /\b(que|adonde|a donde|donde) (pasa|vamos|van|va|iremos)\b.*\b(morimos|morir|muer\w+)\b/, /\b(existe|hay) (el )?(cielo|mas alla)\b/, /\breencarna\w+/],
    summary: "La fe cristiana dice que sí, y se apoya en que Jesús resucitó. No promete solo que el alma siga: habla de una vida nueva para la persona entera.",
    reasons: [
      "Los primeros cristianos no hablaban de una idea bonita. Decían haber visto vivo a alguien que había muerto, y lo mantuvieron aunque les trajo problemas.",
      "Muchísimas culturas han intuido que la muerte no lo es todo. Quien cree ve ahí una pista.",
      "Si Dios es justo y ama, no encaja que una vida rota por otros termine sin más.",
    ],
    objection: "Lo que pensamos y recordamos depende del cerebro, y si se daña puede cambiar hasta el carácter. Parece que cuando muere el cerebro no queda nadie. Y las experiencias cercanas a la muerte pueden tener causas físicas.",
    reply: "Que la mente necesite hoy un cerebro no prueba que Dios no pueda volver a dar la vida. Por eso el cristianismo no se apoya en esas experiencias, sino en la resurrección.",
    open: "La Biblia habla de esto con imágenes: un banquete, una ciudad, una casa con sitio. Las iglesias no coinciden en lo que pasa hasta la resurrección final. La católica, por ejemplo, habla del purgatorio, y las protestantes no.",
    links: [
      { ref: "1CO 15:20", note: "Pablo ve en Jesús al primero de muchos." },
      { ref: "JOH 11:25", note: "Jesús se lo dice a Marta, que acaba de perder a su hermano." },
      { ref: "REV 21:4", note: "Una de las imágenes del final: ya no hay llanto." },
    ],
    sources: ["N. T. Wright, «Sorprendidos por la esperanza», original de 2008", "Stanford Encyclopedia of Philosophy, «Afterlife»", "Catecismo de la Iglesia católica, 1030 a 1032"],
  },
  {
    id: "jesus-existio",
    text: "¿Existió Jesús de verdad?",
    match: [/\b(existio|existiera|existencia de) (de verdad )?(jesus|cristo|jesucristo)\b/, /\b(jesus|cristo|jesucristo) (existio|fue real|es un mito|historico|no existio)\b/, /\bpruebas?\b.*\b(jesus|cristo)\b.*\bexisti/, /\bjosefo\b/, /\btacito\b/],
    summary: "Sí. Casi todos los historiadores de la Antigüedad, creyentes o no, lo dan por seguro. Lo que se discute es quién era, no si vivió.",
    reasons: [
      "Las cartas de Pablo empiezan unos veinte años después de la muerte de Jesús. Pablo cuenta que conoció a Pedro y a Santiago, a quien llama «el hermano del Señor».",
      "El historiador romano Tácito escribe, hacia el año 116, que Cristo fue ejecutado por orden de Poncio Pilato. El judío Flavio Josefo, hacia el 93, también lo nombra.",
      "Es difícil que alguien se inventara un Mesías crucificado. Era una muerte vergonzosa, y contarla ponía las cosas más difíciles.",
    ],
    objection: "No hay nada escrito por él ni por un testigo neutral de aquellos años, y las fuentes principales son de sus seguidores. Copistas cristianos retocaron uno de los pasajes de Josefo.",
    reply: "Eso pasa con casi toda la gente de aquel tiempo que no era poderosa. Para alguien de una aldea de Galilea hay bastantes fuentes. Y el otro pasaje de Josefo, el que habla de Santiago, la mayoría de los estudiosos lo tiene por auténtico.",
    open: "Que lo bautizó Juan y que murió en la cruz son los datos más firmes. Cuánto de lo demás es histórico se estudia caso por caso.",
    links: [
      { ref: "GAL 1:19", note: "Pablo dice a quién conoció en persona. «Jacobo» es Santiago." },
      { ref: "1CO 1:23", note: "Él mismo reconoce que hablar de un crucificado parecía una locura." },
      { ref: "LUK 3:1", note: "Lucas sitúa el relato con gobernantes que conocemos por otras fuentes." },
    ],
    sources: ["Tácito, «Anales» XV, 44", "Flavio Josefo, «Antigüedades judías» XVIII, 63-64 y XX, 200", "Bart Ehrman, «Did Jesus Exist?», 2012"],
  },
  {
    id: "jesus-dios",
    text: "¿Dijo Jesús que era Dios?",
    match: [/\b(jesus|cristo) (es|era|fue|se creia|decia ser|dijo ser|dice ser|dijo que era) (realmente |de verdad )?(dios|el hijo de dios|hijo de dios|divino)\b/, /\b(jesus|cristo)\b.*\b(solo|simplemente|nada mas que) un (hombre|profeta|maestro)\b/, /\bdivinidad de (jesus|cristo)\b/, /\btrinidad\b/, /\bdijo (jesus )?que era dios\b/],
    summary: "No con la frase «yo soy Dios». Pero hizo y dijo cosas que a su alrededor se entendieron así, y sus primeros seguidores, que eran judíos, le dieron muy pronto un lugar que solo daban a Dios.",
    reasons: [
      "Perdona pecados, algo que sus oyentes reservaban a Dios. Por eso lo acusan de blasfemia.",
      "En el Evangelio de Juan dice «Yo y el Padre una cosa somos».",
      "Pablo escribe a los filipenses que Jesús era «en forma de Dios». Muchos estudiosos creen que ahí cita un himno anterior a su carta, de las primeras décadas.",
    ],
    objection: "Las frases más claras están en Juan, que suele considerarse el último de los cuatro Evangelios. En los otros tres, Jesús prefiere llamarse «Hijo del hombre» y dice que el Padre sabe algo que él no sabe. Para parte de los estudiosos, la fe en su divinidad creció después.",
    reply: "La devoción a Jesús está ya en los textos cristianos más antiguos, las cartas de Pablo. El historiador Larry Hurtado cree que surgió de golpe y no poco a poco. La fe cristiana une las dos cosas: hombre de verdad, que no lo sabe todo, y Dios de verdad.",
    open: "La mayoría de las iglesias lo expresa con los concilios de Nicea, en el 325, y de Calcedonia, en el 451. Algunas, como la copta y la armenia, no aceptaron el segundo, aunque también creen que Jesús es Dios y hombre. Judaísmo e islam no aceptan que Jesús sea Dios, y los testigos de Jehová tampoco lo igualan al Padre.",
    links: [
      { ref: "MAR 2:7", note: "La reacción de quienes le oyen perdonar." },
      { ref: "PHI 2:6-7", note: "Uno de los textos más antiguos sobre quién era." },
      { ref: "MAR 13:32", note: "Aquí Jesús dice que hay algo que no sabe." },
    ],
    sources: ["Larry Hurtado, «Señor Jesucristo», original de 2003", "Bart Ehrman, «How Jesus Became God», 2014"],
  },
  {
    id: "resurreccion",
    text: "¿Resucitó Jesús de verdad?",
    match: [/\bresurreccion\b/, /\bresucit(o|ar|ado|ara)\b.*\b(verdad|real|jesus|cristo|prueba|posible|como)/, /\b(jesus|cristo)\b.*\bresucit/, /\b(tumba|sepulcro) (vacia|vacio)\b/],
    summary: "Es el centro de la fe cristiana, y Pablo lo dice sin rodeos: si no ocurrió, la fe no sirve. No se puede demostrar como un experimento, pero hay datos que piden una explicación.",
    reasons: [
      "El testimonio es muy temprano. Pablo copia una lista de testigos que muchos estudiosos sitúan a pocos años de los hechos.",
      "Los discípulos pasaron de esconderse a contarlo en público. También cambiaron Pablo, que perseguía a los cristianos, y Santiago, de una familia que no creía en Jesús.",
      "Los cuatro Evangelios dicen que las primeras en saberlo fueron mujeres. En aquel mundo su palabra pesaba menos, y no es lo que uno inventaría para convencer.",
    ],
    objection: "Los muertos no vuelven, y hay otras explicaciones: visiones de personas en duelo o un relato que fue creciendo. Los Evangelios no coinciden en quién fue al sepulcro ni en dónde se apareció.",
    reply: "Quien cree responde que el duelo no explica bien a un perseguidor como Pablo ni las apariciones a grupos. Y que esas diferencias están en los detalles: en lo principal, los relatos coinciden.",
    open: "Historiadores no creyentes, como Bart Ehrman, aceptan que algunos discípulos estaban convencidos de haberlo visto. Que el sepulcro apareciera vacío lo defienden muchos y otros lo ponen en duda. Qué vieron es lo que la historia no puede cerrar. Ahí entra la fe.",
    links: [
      { ref: "1CO 15:3-5", note: "La lista más antigua que tenemos. Pablo dice que él también la recibió." },
      { ref: "1CO 15:14", note: "Lo que se juega la fe cristiana en esto." },
      { ref: "JOH 20:18", note: "María Magdalena es la primera que lo cuenta." },
    ],
    sources: ["N. T. Wright, «La resurrección del Hijo de Dios», original de 2003", "Dale C. Allison, «The Resurrection of Jesus», 2021", "Bart Ehrman, «How Jesus Became God», 2014"],
  },
  {
    id: "manuscritos",
    text: "¿Han cambiado la Biblia con los siglos?",
    match: [/\bbiblia\b.*\b(cambi\w+|manipul\w+|modific\w+|alterad\w+|fiable|fiar\w*|original|tradu\w+ mal|telefono)/, /\b(cambi\w+|manipul\w+|modific\w+|fiar\w*|fiables?)\b.*\b(la biblia|evangelios?)\b/, /\bmanuscritos?\b/, /\bmar muerto\b/, /\b(quien|cuando|como) (se )?(escribio|escribieron) (la biblia|los evangelios)\b/, /\bevangelios?\b.*\b(fiables?|inventad\w+|de fiar)\b/],
    summary: "Se copió a mano durante siglos, y las copias tienen diferencias. Pero conservamos tantos manuscritos, y algunos tan antiguos, que casi siempre se puede saber qué decía el texto.",
    reasons: [
      "Del Nuevo Testamento hay más de 5.000 manuscritos griegos, enteros o en trozos. El que suele considerarse más antiguo, un fragmento de Juan, se fecha en el siglo II o poco después.",
      "Los rollos del mar Muerto, hallados desde 1947, incluyen una copia de Isaías unos mil años más antigua que las que se conocían en hebreo. En lo esencial dice lo mismo.",
      "Las diferencias están estudiadas y publicadas. Muchas Biblias actuales las señalan en las notas.",
    ],
    objection: "Hay cientos de miles de diferencias entre manuscritos. Y dos pasajes conocidos no están en los más antiguos: el final largo de Marcos y la mujer adúltera de Juan 8.",
    reply: "La gran mayoría no altera el sentido: son faltas de ortografía, palabras en otro orden o sinónimos. Hay tantas porque hay muchísimas copias. Los especialistas saben qué pasajes son dudosos, y son pocos.",
    open: "Los Evangelios suelen fecharse entre los años 65 y 110. Se discute quién los escribió y cuánto recogen de testigos directos. La Reina-Valera de esta app traduce un texto griego más tardío, y por eso trae esos dos pasajes sin avisar.",
    links: [
      { ref: "LUK 1:1-3", note: "Lucas dice que otros escribieron antes y que él lo ha investigado." },
      { ref: "1JO 5:7", note: "Un ejemplo claro: esta frase sobre los tres del cielo falta en los manuscritos griegos antiguos." },
    ],
    sources: ["Bruce Metzger y Bart Ehrman, «The Text of the New Testament», 4.ª ed., 2005", "Instituto para la Investigación Textual del Nuevo Testamento, Münster", "Emanuel Tov, «Textual Criticism of the Hebrew Bible»"],
  },
  {
    id: "contradicciones",
    text: "¿La Biblia se contradice?",
    match: [/\bcontradi(ce|cen|ccion|cciones|ctori\w+)\b/, /\bbiblia\b.*\berrores\b/, /\berrores\b.*\bbiblia\b/, /\binerran\w+/],
    summary: "Tiene diferencias reales, y es mejor no disimularlas. La mayoría son detalles. La Biblia no es un libro, son muchos, escritos durante siglos por gente distinta.",
    reasons: [
      "Mateo, Marcos y Lucas tienen párrafos casi iguales. La mayoría de los especialistas cree que Mateo y Lucas usaron Marcos. Aun así, cada uno cuenta a su manera, y nadie borró las diferencias.",
      "La Iglesia antigua conocía esas diferencias. Hubo quien los fundió en uno solo, y aun así se conservaron los cuatro.",
      "A veces el contraste es a propósito. Dos proverbios seguidos aconsejan lo contrario, porque depende del momento.",
    ],
    objection: "Mateo y Lucas dan antepasados distintos de Jesús. Mateo dice que Judas se ahorcó, y Hechos, que cayó y se reventó. Si es palabra de Dios, no debería haber errores.",
    reply: "Hay intentos de encajar cada caso, unos mejores que otros. Muchos cristianos no los necesitan: creen que Dios habló por medio de personas, con su estilo y sus límites.",
    open: "Muchas iglesias evangélicas afirman que la Biblia no tiene errores, tampoco de historia. La católica dice que enseña sin error la verdad que Dios quiso dejar para nuestra salvación.",
    links: [
      { ref: "PRO 26:4-5", note: "Dos consejos opuestos, uno detrás de otro." },
      { ref: "MAT 27:5", note: "La muerte de Judas según Mateo." },
      { ref: "ACT 1:18", note: "En griego dice que cayó de cabeza. Esta traducción pone «colgándose», que junta los dos relatos." },
    ],
    sources: ["Concilio Vaticano II, «Dei Verbum» 11, 1965", "Declaración de Chicago sobre la inerrancia bíblica, 1978", "Raymond E. Brown, «El nacimiento del Mesías», original de 1977"],
  },
  {
    id: "canon",
    text: "¿Quién decidió qué libros entran en la Biblia?",
    match: [/\b(quien|como|cuando)\b.*\b(decid\w+|elig\w+|escog\w+)\b.*\b(libros|evangelios|biblia)\b/, /\b(apocrif[oa]s?|deuterocanonic[oa]s?)\b/, /\bevangelio de (tomas|judas|maria magdalena|felipe)\b/, /\b(concilio de )?nicea\b/, /\bcanon\b/, /\bconstantino\b/],
    summary: "No lo decidió una sola persona, ni se votó en Nicea. Las comunidades cristianas fueron usando unos libros, y las listas recogieron sobre todo lo que ya se leía.",
    reasons: [
      "Hacia el año 200 ya se aceptaban en casi todas partes los cuatro Evangelios y las cartas de Pablo.",
      "La lista más antigua que se conserva con los 27 libros exactos del Nuevo Testamento está en una carta de Atanasio de Alejandría, del año 367.",
      "Importaba que el libro viniera de los apóstoles o de su círculo, que encajara con la fe recibida y que se leyera en muchas iglesias.",
    ],
    objection: "Quedaron fuera otros textos, como el Evangelio de Tomás o el de Judas. Puede parecer que ganó un grupo y escondió lo demás.",
    reply: "Hubo grupos enfrentados, y unos ganaron. Pero esos textos se pueden leer hoy, y la mayoría de los especialistas los fecha en el siglo II, después de los cuatro Evangelios. De Tomás se discute si guarda algunos dichos antiguos.",
    open: "Las Biblias no son todas iguales. La católica y las ortodoxas tienen más libros en el Antiguo Testamento que la protestante, que es la de esta app.",
    links: [
      { ref: "COL 4:16", note: "Las cartas pasaban de una comunidad a otra." },
      { ref: "2PE 3:15-16", note: "Aquí las cartas de Pablo ya se ponen junto a «las otras Escrituras»." },
    ],
    sources: ["Bruce Metzger, «The Canon of the New Testament», 1987", "Atanasio de Alejandría, carta pascual 39, año 367", "Catecismo de la Iglesia católica, 120"],
  },
  {
    id: "religiones",
    text: "¿Por qué el cristianismo y no otra religión?",
    match: [/\botras? religion(es)?\b/, /\b(todas las|cual|que|unica|muchas|tantas) religion(es)?\b/, /\b(islam|musulman\w*|budis\w+|budistas?|hinduis\w+|judaismo|mahoma|coran)\b/, /\bsi (hubiera|hubieras|hubiese) nacido en\b/, /\breligion verdadera\b/],
    summary: "El cristianismo se apoya en algo que dice que ocurrió: la vida, la muerte y la resurrección de Jesús. Por eso se puede examinar. Creerlo no obliga a despreciar lo que hay de verdad en otras religiones.",
    reasons: [
      "En el centro hay un Dios que busca a quien se ha perdido. Vivir bien viene después, como respuesta. Vivir bien viene después, como respuesta.",
      "Un Dios que se hace hombre, muere en una cruz y perdona a quien lo mata es una idea poco común.",
      "Las religiones no dicen todas lo mismo. Judaísmo e islam no aceptan que Jesús sea Dios, y el budismo no parte de un creador. Tomarlas en serio es reconocerlo.",
    ],
    objection: "Casi todo el mundo cree lo que se cree donde nació. Quien nace en Marruecos suele ser musulmán, y quien nace en Tailandia, budista. ¿Cómo va a rechazar Dios a quien no tuvo ocasión?",
    reply: "El lugar donde nacemos influye en casi todo lo que pensamos, y eso no dice qué es verdad. Sobre quien no ha conocido a Jesús, muchos cristianos creen que Dios juzga con justicia lo que cada persona pudo saber.",
    open: "Las iglesias no coinciden. La católica enseña que puede salvarse quien busca a Dios con sinceridad sin conocer a Cristo. Muchas evangélicas piensan que hace falta creer en él en esta vida.",
    links: [
      { ref: "JOH 14:6", note: "La frase más tajante de Jesús sobre esto." },
      { ref: "ACT 10:34-35", note: "Pedro reconoce que a Dios le agrada gente de cualquier nación." },
      { ref: "LUK 15:4", note: "La imagen de alguien que sale a buscar a quien falta." },
    ],
    sources: ["Concilio Vaticano II, «Lumen gentium» 16 y «Nostra aetate» 2", "Stanford Encyclopedia of Philosophy, «Religious Diversity (Pluralism)»"],
  },
  {
    id: "infierno",
    text: "¿Cómo puede un Dios bueno mandar a alguien al infierno?",
    match: [/\binfiernos?\b/, /\bcondena(r|do|da|cion)? etern\w+/, /\b(castigo|fuego) etern\w+/, /\bpurgatorio\b/],
    summary: "Muchos cristianos no lo entienden como un lugar de tortura al que Dios envía, sino como quedarse lejos de él por propia decisión. No hay acuerdo sobre cuánto dura ni sobre quién acaba así.",
    reasons: [
      "Si el amor no se puede imponer, tiene que ser posible decir que no. C. S. Lewis escribió que las puertas del infierno están cerradas por dentro.",
      "Un Dios al que le diera igual el mal no sería bueno. El juicio dice a las víctimas que lo que les hicieron importa.",
      "La Biblia dice que Dios quiere que todos se salven y que no disfruta con la muerte del malvado.",
    ],
    objection: "Un castigo sin final por una vida que sí lo tiene no parece justo. Y mucha gente no rechaza a Dios, sino una idea de Dios que le hizo daño.",
    reply: "Por razones así hay cristianos que leen los textos de otra manera. Unos creen que quien rechaza a Dios deja de existir. Otros esperan que al final todos vuelvan, como Gregorio de Nisa en el siglo IV.",
    open: "Jesús habla de esto con imágenes, como el fuego y las tinieblas. La enseñanza más extendida, católica y protestante, es que esa separación es para siempre. La Iglesia católica no ha afirmado de nadie en concreto que esté allí.",
    links: [
      { ref: "MAT 25:46", note: "El texto que más pesa en la lectura tradicional." },
      { ref: "EZE 33:11", note: "El profeta insiste en que Dios no quiere ese final." },
      { ref: "1TI 2:4", note: "Quienes esperan que todos se salven citan esta frase." },
    ],
    sources: ["Catecismo de la Iglesia católica, 1033 a 1037", "C. S. Lewis, «El problema del dolor», original de 1940", "Stanford Encyclopedia of Philosophy, «Heaven and Hell in Christian Thought»"],
  },
  {
    id: "violencia",
    text: "¿Por qué hay tanta violencia en el Antiguo Testamento?",
    match: [/\b(violen\w+|matanzas?|genocidio\w*|masacres?|cruel\w*|sangrient\w+|venganza)\b.*\b(antiguo testamento|biblia|dios|canaan|josue)\b/, /\b(antiguo testamento|biblia|dios|josue)\b.*\b(violen\w+|matanzas?|genocidio\w*|masacres?|cruel\w*|asesin\w+)\b/, /\bdios\b.*\b(manda|mando|ordena|ordeno)\b.*\bmat\w+/, /\bcananeos\b/, /\bamalec\b/],
    summary: "Hay textos muy duros, y es normal que choquen. Algunos cuentan lo que pasó sin aprobarlo. Otros dicen que Dios mandó matar, y esos son los difíciles de verdad.",
    reasons: [
      "Los relatos de guerra de aquella época exageraban. El libro de Josué dice que no quedó nadie con vida y, poco después, esos pueblos siguen allí.",
      "La arqueología no encuentra una conquista rápida y total. Muchos especialistas piensan que Israel surgió en buena parte dentro de la propia Canaán.",
      "Los cristianos leen esos textos a la luz de Jesús, que manda amar a los enemigos. Ya en el Antiguo Testamento, Dios perdona a Nínive, la ciudad enemiga.",
    ],
    objection: "El texto dice con claridad que Dios ordena matar, también a mujeres y niños. Que haya exageración no quita que se presente como su voluntad, y se ha usado para justificar matanzas.",
    reply: "Muchos cristianos responden que la Biblia recoge cómo un pueblo fue entendiendo a Dios, también con ideas de su tiempo. Otros creen que fue un juicio para un momento único. Ninguna de las dos respuestas lo presenta como un ejemplo que seguir.",
    open: "Ninguna explicación deja a todo el mundo en paz. En el siglo III, Orígenes ya prefería leer esas guerras como una lucha interior contra el mal.",
    links: [
      { ref: "JOS 10:40", note: "Dice que lo mató todo." },
      { ref: "JDG 1:28", note: "El libro siguiente cuenta que esa gente seguía en la tierra." },
      { ref: "MAT 5:44", note: "Jesús pide lo contrario para los enemigos." },
    ],
    sources: ["Orígenes, «Homilías sobre Josué»", "Israel Finkelstein y Neil Asher Silberman, «La Biblia desenterrada», original de 2001", "Paul Copan, «Is God a Moral Monster?», 2011"],
  },
  {
    id: "esclavitud",
    text: "¿La Biblia aprueba la esclavitud?",
    match: [/\besclav(os?|as?|itud)\b.*\b(biblia|dios|pablo|jesus|permit\w+|aprueba|acepta|antiguo|cristian\w+)/, /\b(biblia|dios|pablo|jesus|cristian\w+)\b.*\besclavitud\b/, /\b(biblia|dios)\b.*\b(permite|aprueba|acepta)\b.*\besclav/],
    summary: "La regula y no la prohíbe, y hay que decirlo claro. También contiene las ideas en las que se apoyaron muchos cristianos para acabar con ella.",
    reasons: [
      "La historia que da origen a Israel es la de un pueblo de esclavos al que Dios libera.",
      "La ley de Moisés ponía límites. Uno llama la atención: manda no devolver a su amo al esclavo que huye.",
      "Pablo escribe que ya no hay «siervo, ni libre», y pide a un amo que reciba a su esclavo como a un hermano. William Wilberforce citó textos así contra la trata. Los cuáqueros se apoyaron sobre todo en otra frase de Jesús: tratar a los demás como queremos que nos traten.",
    ],
    objection: "El Levítico permite comprar esclavos extranjeros y dejarlos en herencia. Varias cartas mandan a los esclavos obedecer. Durante siglos hubo cristianos que defendieron la esclavitud con la Biblia en la mano.",
    reply: "Quien cree responde que esos textos parten de un mundo donde la esclavitud estaba en todas partes y empujan en otra dirección. Gregorio de Nisa la condenó ya en el siglo IV. No es una excusa: los cristianos tardaron demasiado en sacar la conclusión.",
    open: "Se discute por qué el Nuevo Testamento no la condena. Unos piensan que aquellas comunidades no podían cambiar el Imperio romano; otros, que es un límite real de esos textos.",
    links: [
      { ref: "DEU 23:15", note: "La ley sobre quien se escapa." },
      { ref: "LEV 25:44", note: "La ley que permite comprarlos. Está ahí y conviene leerla." },
      { ref: "PHM 1:16", note: "Pablo pide que Onésimo vuelva como hermano." },
    ],
    sources: ["Gregorio de Nisa, «Homilías sobre el Eclesiastés», IV", "Mark A. Noll, «The Civil War as a Theological Crisis», 2006"],
  },
  {
    id: "mujeres",
    text: "¿La Biblia trata peor a las mujeres?",
    match: [/\b(biblia|dios|iglesia|pablo|jesus|cristianismo)\b.*\b(machis\w+|patriarc\w+|feminis\w+)/, /\b(machis\w+|patriarc\w+|feminis\w+)\b.*\b(biblia|dios|iglesia|pablo|cristian\w+)/, /\b(biblia|iglesia|pablo)\b.*\b(la mujer|las mujeres)\b/, /\bmujeres?\b.*\b(sacerdot\w+|cura|pastoras?|callar|callen|someti\w+|sumis\w+|inferior\w*)\b/],
    summary: "Se escribió en sociedades donde mandaban los hombres, y se nota. También hay en ella mujeres que gobiernan y anuncian, y un Jesús que las trató con una libertad que sorprendía.",
    reasons: [
      "La primera página dice que hombre y mujer están hechos a imagen de Dios.",
      "Débora gobierna Israel y es profetisa. Pablo nombra a Febe, al servicio de la iglesia de Cencreas, y a Junia, a la que muchos estudiosos cuentan entre los apóstoles.",
      "Jesús conversa con la samaritana, y a sus discípulos les extraña. Y en el Evangelio de Juan es María Magdalena quien anuncia primero la resurrección.",
    ],
    objection: "Hay leyes que ponen a la mujer bajo el poder del padre o del marido, y dos cartas que le mandan callar, una de ellas en la asamblea. Con esos textos se la ha apartado durante siglos.",
    reply: "Muchos cristianos creen que esas normas respondían a su tiempo y que el conjunto apunta a la igualdad. Una de esas cartas, la primera a los corintios, da por hecho que las mujeres rezan y profetizan en público.",
    open: "Las iglesias no coinciden. Muchas protestantes tienen pastoras. La católica, las ortodoxas y otras evangélicas no ordenan a mujeres como sacerdotes o pastoras.",
    links: [
      { ref: "JDG 4:4", note: "Débora, profetisa y juez de su pueblo." },
      { ref: "1CO 14:34", note: "La frase más citada para apartarlas." },
      { ref: "1CO 11:5", note: "Unas páginas antes, las mujeres sí hablan en la asamblea." },
    ],
    sources: ["Elisabeth Schüssler Fiorenza, «En memoria de ella», original de 1983", "Eldon Jay Epp, «Junia: The First Woman Apostle», 2005", "Juan Pablo II, «Ordinatio sacerdotalis», 1994"],
  },
  {
    id: "homosexualidad",
    text: "¿Qué dice la Biblia de la homosexualidad?",
    match: [/\bhomosexual\w*/, /\b(gays?|lesbianas?|lgtb\w*|bisexual\w*)\b/, /\b(mismo sexo|matrimonio igualitario)\b/],
    summary: "Pocos textos hablan de relaciones entre personas del mismo sexo, y los que lo hacen las rechazan. Los cristianos no coinciden en si se refieren a las parejas de hoy. Ninguna de las dos lecturas permite despreciar a nadie.",
    reasons: [
      "La lectura tradicional une esos textos con lo que dicen el Génesis y Jesús sobre el matrimonio entre hombre y mujer. Es la de la Iglesia católica, las ortodoxas y muchas evangélicas.",
      "Otros cristianos creen que hablan de abusos o de excesos, y no de una pareja que se quiere y es fiel. Varias iglesias protestantes celebran o bendicen esas uniones.",
      "La dignidad no está en discusión. El Catecismo católico pide acoger a las personas homosexuales «con respeto, compasión y delicadeza» y evitar toda discriminación injusta.",
    ],
    objection: "Las iglesias han hecho mucho daño a personas gays y lesbianas, y muchas les siguen pidiendo que renuncien a tener pareja. A mucha gente eso le parece incompatible con un Dios que ama.",
    reply: "Muchos creyentes reconocen ese daño. No coinciden en qué hay que cambiar: para unos, el trato; para otros, también la enseñanza.",
    open: "El debate sigue abierto dentro de muchas iglesias. En los Evangelios, Jesús no habla de ello directamente.",
    links: [
      { ref: "ROM 1:26-27", note: "El texto más discutido. Unos creen que rechaza cualquier relación así y otros, que Pablo piensa en excesos de su época." },
      { ref: "MAT 19:4-5", note: "Le preguntan por el divorcio, y Jesús cita el Génesis." },
      { ref: "GEN 1:27", note: "Toda persona, a imagen de Dios." },
    ],
    sources: ["Catecismo de la Iglesia católica, 2357 a 2359", "Robert Gagnon, «The Bible and Homosexual Practice», 2001", "James V. Brownson, «Bible, Gender, Sexuality», 2013"],
  },
  {
    id: "iglesia",
    text: "¿Y las cruzadas, la Inquisición y los abusos?",
    match: [/\bcruzadas\b/, /\binquisicion\b/, /\b(abusos?|pederast\w+|pedofil\w+)\b.*\b(iglesia|curas?|sacerdotes?|obispos?)\b/, /\b(iglesia|curas?|sacerdotes?|obispos?)\b.*\b(abus\w+|pederast\w+|pedofil\w+|hipocrit\w+|corrupt\w+|riquezas?)\b/, /\bguerras? (de|por la) religion\b/],
    summary: "Ocurrieron, hicieron mucho daño y no hay que disculparlos. Van contra lo que enseñó Jesús, y sus propias palabras los juzgan.",
    reasons: [
      "Jesús mandó guardar la espada y avisó de que habría lobos vestidos de oveja. Usar su nombre para hacer daño es lo contrario de seguirle.",
      "La misma fe ha levantado hospitales y escuelas, y movió a gente como Martin Luther King, que era pastor.",
      "Juan Pablo II pidió perdón en público en el año 2000 por pecados cometidos por católicos a lo largo de la historia.",
    ],
    objection: "No fueron unos pocos casos sueltos. En los abusos a menores hubo obispos que los taparon durante décadas para proteger a la institución. Si la fe hiciera mejores a las personas, se notaría.",
    reply: "Es una acusación justa, y la respuesta no son palabras, sino justicia para las víctimas. El cristianismo no dice que los creyentes sean mejores: dice que necesitan perdón y cambiar. Eso no libra a nadie de los tribunales.",
    open: "Los historiadores discuten cuánto pesaron la religión, el poder y el dinero en cada caso. Para la Inquisición española se calculan hoy unos miles de ejecuciones, muchas menos de las que se dijeron. Cada una fue una injusticia.",
    links: [
      { ref: "MAT 26:52", note: "La orden de guardar la espada." },
      { ref: "MAT 7:15", note: "El aviso sobre quienes hablan en su nombre." },
      { ref: "MAT 18:6", note: "Una de sus frases más duras va contra quien daña a los pequeños." },
    ],
    sources: ["Henry Kamen, «La Inquisición española»", "Comisión Independiente sobre los Abusos en la Iglesia (CIASE), Francia, 2021", "Defensor del Pueblo de España, informe sobre los abusos en la Iglesia católica, 2023"],
  },
  {
    id: "diluvio",
    text: "¿Ocurrió el diluvio de verdad?",
    match: [/\bdiluvio\b.*\b(verdad|real|ocurri|existi|ciencia|prueba|mundial|paso|mito|posible)/, /\b(verdad|real|ocurrio|existio|prueba\w*|posible|mito)\b.*\b(diluvio|arca de noe)\b/, /\bgilgamesh\b/, /\barca de noe\b.*\b(encontr\w+|existi\w+|cab\w+|animales)/],
    summary: "No hay señales de una inundación que cubriera todo el planeta. Muchos cristianos creen que el relato recuerda una gran inundación local, o que enseña otra cosa: qué hace Dios ante un mundo lleno de violencia.",
    reasons: [
      "En Mesopotamia se contaban historias muy parecidas, como la del poema de Gilgamesh, y algunas son más antiguas que el Génesis. Puede haber detrás el recuerdo de una inundación real.",
      "Lo que cambia es el motivo. En uno de esos relatos, el dios Enlil manda el agua porque los humanos hacen demasiado ruido. En el Génesis es por la violencia.",
      "El relato acaba con una promesa para todos los seres vivos, no solo para un pueblo.",
    ],
    objection: "La geología no deja sitio para un diluvio mundial hace unos miles de años. Y un Dios que ahoga a casi todos resulta difícil de aceptar.",
    reply: "Muchos cristianos están de acuerdo con la geología. La palabra hebrea para «tierra» también significa país o región, y por eso algunos leen una inundación local. Otros recuerdan que el texto dice que el agua cubrió todos los montes. Lo segundo es más duro. El propio relato dice que a Dios le dolió.",
    open: "Hay cristianos que defienden un diluvio mundial. Y no se sabe qué inundación pudo haber detrás, si la hubo. Se ha propuesto alguna de los ríos Tigris y Éufrates, y también una del mar Negro, que se discute mucho.",
    links: [
      { ref: "GEN 6:11", note: "El motivo que da el relato: violencia." },
      { ref: "GEN 6:6", note: "Dios no aparece indiferente: le pesa." },
      { ref: "GEN 9:11", note: "La promesa con la que termina." },
    ],
    sources: ["Stephanie Dalley, «Myths from Mesopotamia», 1989", "David R. Montgomery, «The Rocks Don't Lie», 2012"],
  },
];

export const debateById = (id: string) => DEBATES.find((d) => d.id === id);
