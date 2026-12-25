// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/**
 * El viaje por la Biblia: partes, etapas y días, en el orden en que se enseñan. Son 87 días, y los tres primeros
 * pasos, que salen de los temas elegidos (topics.ts), completan los 90.
 *
 * "key" es como se anota el día al terminarlo. No se cambia nunca: borraría el avance de quien ya lo ha leído.
 * "setting" sitúa la lectura y es para todo el mundo. "why" y "meaning" son la explicación, de Premium. Lo que va
 * entre comillas «» en "meaning" es cita literal del pasaje. Los textos explican y dicen cuándo no hay acuerdo; no
 * hablan en nombre de Dios ni sacan conclusiones sobre quien lee.
 */
export type JourneyDay = { key: string; ref: string; title: string; setting: string; why: string; meaning: string; question: string };
export type JourneyStage = { id: string; name: string; about: string; days: JourneyDay[] };
export type JourneyPart = { id: string; name: string; about: string; stages: JourneyStage[] };

export const JOURNEY: JourneyPart[] = [
  {
    id: "comienzos", name: "Los comienzos",
    about: "Cómo empieza todo: el mundo recién hecho, el diluvio, Babel y una familia con muchos líos, de Abraham a José.",
    stages: [
      {
        id: "creacion", name: "La creación", about: "Un mundo recién hecho y la primera vez que alguien se esconde.",
        days: [
          {
            key: "creacion/1", ref: "GEN 1:1-13", title: "Que haya luz",
            setting: "Es la primera página de la Biblia. Todavía no hay nada en su sitio: ni luz, ni tierra firme, ni plantas.",
            why: "Por qué el mundo empieza poniendo orden",
            meaning: "Al principio la tierra está «desordenada y vacía» y todo es oscuridad. En otros relatos antiguos el mundo nace de una pelea entre dioses. Aquí no hay pelea: Dios habla y las cosas aparecen. Lo primero que hace es separar. Aparta la luz de la oscuridad, el agua de arriba de la de abajo, el mar de la tierra. Cuando cada cosa tiene su sitio, salen las plantas. El relato va despacio, día a día, y repite que aquello «era bueno». Hay quien lo lee como una crónica y quien lo lee como un poema sobre el sentido del mundo. En los dos casos dice lo mismo: el mundo tiene un orden y vale la pena.",
            question: "¿Qué te gustaría poner en su sitio esta semana?",
          },
          {
            key: "creacion/2", ref: "GEN 3:1-13", title: "El fruto del huerto",
            setting: "Dios ha puesto a un hombre y a una mujer en un huerto donde no les falta nada. Pueden comer de todo menos de un árbol.",
            why: "Por qué se esconden después de comer",
            meaning: "La serpiente no obliga a nadie. Hace una pregunta con trampa y siembra una duda: quizá Dios os oculta algo. Ellos comen y se les abren los ojos, como les había dicho, pero lo que ven no es lo que esperaban. Se ven desnudos y les da vergüenza. Entonces se tapan y se esconden. Dios no llega gritando. Pregunta: «¿Dónde estás tú?». Y empieza una escena muy reconocible: él le echa la culpa a ella, y ella, a la serpiente. Nadie dice simplemente que ha sido él. El relato explica así, con una historia corta, cómo entran en la vida el miedo, la vergüenza y la costumbre de culpar a otro.",
            question: "¿Cuándo te ha costado decir «he sido yo»?",
          },
        ],
      },
      {
        id: "noe", name: "Noé", about: "Un barco, una paloma y una promesa para todos los seres vivos.",
        days: [
          {
            key: "noe/1", ref: "GEN 8:6-22", title: "La paloma y la hoja",
            setting: "La tierra se ha llenado de violencia y Dios envía un diluvio. Noé, su familia y los animales llevan meses encerrados en el arca, esperando a que baje el agua.",
            why: "Por qué Noé espera antes de salir",
            meaning: "Ya no llueve, pero Noé no sabe si el agua se ha retirado del todo. Suelta una paloma y vuelve, porque no encuentra dónde posarse. Espera siete días y prueba otra vez. Ahora trae «una hoja de oliva tomada en su pico». Es solo una hoja, pero significa que algo ha vuelto a crecer. Espera otros siete días y la paloma ya no regresa. Aun así, Noé no sale hasta que Dios se lo dice. Lo primero que hace fuera es levantar un altar a Dios. La historia acaba con una promesa sencilla: seguirá habiendo siembra y cosecha, frío y calor, verano e invierno. Después de un desastre, la vida normal se cuenta aquí como un regalo.",
            question: "¿Qué señal pequeña te ha dicho alguna vez que lo peor había pasado?",
          },
          {
            key: "noe/2", ref: "GEN 9:8-17", title: "El arco en las nubes",
            setting: "Noé y los suyos han salido del arca y empiezan de nuevo. Dios les habla de lo que va a pasar a partir de ahora.",
            why: "Qué promete Dios después del diluvio",
            meaning: "Un pacto era un acuerdo serio entre dos partes, y cada una solía poner sus condiciones. Este es distinto: solo se compromete una. Dios promete que no volverá a hacerlo, «ni habrá más diluvio para destruir la tierra», y aquí no pide nada a cambio. Tampoco lo promete solo a Noé. Lo repite varias veces: es para su familia, para quienes vengan después y para todos los animales. Como señal pone el arco iris. Lo curioso es para quién sirve esa señal. No es para que la gente recuerde: Dios la pone para acordarse él mismo del pacto. La palabra hebrea significa también arco de guerra. Muchos ven ahí un arma colgada, que ya no se va a usar.",
            question: "¿Qué promesa te ha ayudado a volver a empezar?",
          },
        ],
      },
      {
        id: "babel", name: "Babel", about: "Una torre para llegar al cielo y una lengua que se rompe en muchas.",
        days: [
          {
            key: "babel/1", ref: "GEN 11:1-9", title: "La torre",
            setting: "Han pasado generaciones desde el diluvio y todo el mundo habla el mismo idioma. Al desplazarse, encuentran una llanura y se quedan a vivir allí.",
            why: "Qué buscaban los que levantaron la torre",
            meaning: "Tienen una técnica nueva: ladrillos cocidos en lugar de piedra. Con ella quieren construir una torre «cuya cúspide llegue al cielo». Dan dos razones. Una es hacerse famosos: «hagámonos un nombre». La otra es el miedo a separarse. El relato tiene su punto de humor: la torre que iba a tocar el cielo es tan pequeña que Dios tiene que bajar para verla. Entonces confunde sus lenguas, dejan de entenderse y abandonan la obra. Acaban repartidos por todas partes, justo lo que querían evitar. La historia sirve para explicar por qué hay tantos idiomas. También deja una pregunta: qué pasa cuando un proyecto común solo busca hacerse grande.",
            question: "¿Con quién te cuesta entenderte, aunque habléis el mismo idioma?",
          },
        ],
      },
      {
        id: "abraham", name: "Abraham y Sara", about: "Una pareja mayor que deja su tierra por una promesa difícil de creer.",
        days: [
          {
            key: "abraham/1", ref: "GEN 12:1-9", title: "Sal de tu tierra",
            setting: "Abram vive con su mujer, Sarai, en Harán, en lo que hoy es el sur de Turquía. No tienen hijos y él ya ha cumplido setenta y cinco años.",
            why: "Por qué se va sin saber adónde",
            meaning: "Dios le pide que deje tres cosas, cada una más cercana que la anterior: su tierra, su parentela y la casa de su padre. En aquel tiempo la familia lo era todo: daba trabajo, protección y un lugar en el mundo. A cambio recibe solo una promesa. Ni siquiera le dice el nombre del sitio: es «la tierra que te mostraré». También le anuncia que en él «serán benditas» todas las familias de la tierra, así que la promesa va mucho más allá de una sola casa. El texto no cuenta sus dudas ni su conversación con Sarai. Dice que se fue. Al llegar no se instala: monta la tienda, sigue y vuelve a caminar.",
            question: "¿Qué cambio importante hiciste sin tenerlo todo claro?",
          },
          {
            key: "abraham/2", ref: "GEN 18:1-15", title: "La risa de Sara",
            setting: "Han pasado muchos años. Abram y Sarai se llaman ahora Abraham y Sara, y el hijo que se les prometió sigue sin llegar.",
            why: "Por qué se ríe Sara cuando oye la noticia",
            meaning: "Es mediodía y hace mucho calor. Aparecen tres desconocidos y Abraham corre a atenderlos. Ofrece «un bocado de pan» y acaba preparando un banquete. En aquellas tierras secas, recibir bien a quien pasaba podía salvarle la vida. Uno de los visitantes anuncia que Sara tendrá un hijo. Ella lo oye desde la tienda y se ríe por dentro. No es raro: los dos son ancianos y hace tiempo que dejó de esperarlo. La pregunta va dirigida a Abraham: «¿Hay para Dios alguna cosa difícil?». Sara tiene miedo y niega haberse reído. No hay castigo, solo una respuesta tranquila: sí te has reído. Un año después nace Isaac, un nombre que en hebreo recuerda a la risa.",
            question: "¿Qué buena noticia te costó creer?",
          },
        ],
      },
      {
        id: "jacob", name: "Jacob", about: "Engañó a su hermano, huyó y tuvo que volver a mirarlo a la cara.",
        days: [
          {
            key: "jacob/1", ref: "GEN 28:10-22", title: "Una escalera en sueños",
            setting: "Jacob, nieto de Abraham, ha engañado a su padre para quedarse con la bendición de su hermano Esaú. Ahora huye, solo, porque su hermano quiere matarlo.",
            why: "Qué le promete Dios a un hombre que huye",
            meaning: "Jacob no va de peregrino: está escapando. Se le hace de noche en un sitio cualquiera y usa una piedra como almohada. Allí sueña con una escalera que une la tierra con el cielo. Dios no le echa en cara el engaño. Le repite la promesa que hizo a su abuelo y añade algo para él: «te guardaré por donde quiera que fueres». Al despertar dice: «Ciertamente Jehová está en este lugar, y yo no lo sabía». Por eso llama a aquel sitio Beth-el, que significa casa de Dios. Aun así, Jacob sigue siendo Jacob: hace un trato lleno de condiciones. Si me das pan, ropa y una vuelta en paz, entonces serás mi Dios.",
            question: "¿En qué lugar corriente te has sentido en paz sin esperarlo?",
          },
          {
            key: "jacob/2", ref: "GEN 33:1-11", title: "El abrazo de Esaú",
            setting: "Han pasado veinte años y Jacob vuelve a casa. La noche anterior ha luchado con un desconocido: ha salido cojo y con un nombre nuevo, Israel. Ahora ve venir a Esaú con cuatrocientos hombres.",
            why: "Cómo vuelve Jacob a mirar a quien había hecho daño",
            meaning: "Jacob espera lo peor. Reparte a los suyos, se pone delante y se inclina siete veces, como se hacía ante un rey. Esaú rompe la escena: corre hacia él, lo abraza y lo besa, «y lloraron». El texto no explica qué ha pasado dentro de Esaú en esos años. Tampoco Jacob pide perdón con palabras claras. Lo intenta con un regalo enorme, y Esaú lo rechaza al principio: ya tiene bastante. Jacob insiste y dice algo muy hondo: ver su cara ha sido «como si hubiera visto el rostro de Dios». Después cada uno vive en su sitio. No vuelven a ser niños que comparten casa, pero dejan de ser enemigos.",
            question: "¿Hay alguien a quien te gustaría volver a saludar?",
          },
        ],
      },
      {
        id: "jose", name: "José", about: "Sus hermanos lo venden. Años después, tienen que pedirle pan.",
        days: [
          {
            key: "jose/1", ref: "GEN 37:3-11", title: "La túnica y los sueños",
            setting: "José tiene diecisiete años y es uno de los doce hijos de Jacob, a quien aquí se llama Israel. Es el preferido de su padre, y todos lo saben.",
            why: "Cómo empieza el odio entre estos hermanos",
            meaning: "Nadie ha hecho todavía nada grave, pero todo está preparado. El padre quiere más a uno y lo demuestra con una ropa especial. Los demás lo ven cada día y ya «no le podían hablar pacíficamente». Entonces José cuenta sus sueños: los manojos de trigo de sus hermanos se inclinan ante el suyo, y luego el sol, la luna y once estrellas. Once son sus hermanos, así que el mensaje se entiende sin explicación. No sabemos si lo cuenta por ingenuidad o por presumir. El texto enseña cómo crece un rencor: con un trato desigual, con silencios y con palabras dichas en mal momento. Conviene recordar este sueño, porque la historia volverá a él.",
            question: "¿Qué trato desigual recuerdas todavía?",
          },
          {
            key: "jose/2", ref: "GEN 37:18-28", title: "Vendido",
            setting: "Jacob manda a José a ver cómo están sus hermanos, que cuidan el ganado lejos de casa. Ellos lo reconocen desde lejos.",
            why: "Qué hace cada hermano ese día",
            meaning: "Lo llaman «el soñador», ni siquiera por su nombre. El plan es matarlo y decir que lo devoró un animal. Pero no todos piensan igual. Rubén, el mayor, consigue que lo echen a un pozo sin agua, porque quiere sacarlo después. No se atreve a decirlo en voz alta. Judá propone venderlo: así se libran de él sin matarlo. Hay un detalle muy frío: con José en el pozo, se sientan a comer. Lo venden «por veinte piezas de plata» y se lo llevan a Egipto. El relato no hace discursos. Deja ver cómo un grupo llega a algo terrible entre la rabia de unos y el medio silencio de otros.",
            question: "¿Cuándo te habría gustado decir algo en voz alta y no pudiste?",
          },
          {
            key: "jose/3", ref: "GEN 39:20-23", title: "En la cárcel",
            setting: "En Egipto, José ha llegado a encargarse de la casa de un hombre importante. La mujer de este lo acusa de algo que no ha hecho, y su amo la cree.",
            why: "Qué hace José cuando ya no puede caer más bajo",
            meaning: "Es la segunda vez que lo pierde todo sin tener la culpa. El pasaje es corto y no cuenta qué siente José. Repite dos veces que Dios estaba con él, y no lo dice en el palacio, sino en la cárcel. Eso no le abre la puerta. Lo que cambia es que el jefe de la prisión confía en él y le deja a cargo de los demás presos: «todo lo que hacían allí, él lo hacía». José hace bien lo que tiene delante, aunque sea en un sitio donde no debería estar. Allí conocerá a dos sirvientes del faraón y explicará sus sueños. José le pedirá a uno que se acuerde de él, y ese hombre tardará dos años en hacerlo.",
            question: "¿Quién te dio su confianza en un mal momento?",
          },
          {
            key: "jose/4", ref: "GEN 41:25-41", title: "Los sueños del faraón",
            setting: "El faraón ha soñado con siete vacas gordas y siete flacas, y nadie sabe explicárselo. Un sirviente se acuerda por fin del preso que entendía los sueños.",
            why: "Cómo pasa José de la cárcel al palacio",
            meaning: "José podría limitarse a contestar y volver a su celda. Explica el sueño: vienen siete años de mucha cosecha y después siete de hambre. Pero no se queda en la mala noticia. Propone un plan muy concreto: guardar una quinta parte del grano durante los años buenos y poner al frente a «un varón prudente y sabio». No se ofrece él. Es el faraón quien lo elige, aunque sea extranjero y acabe de salir de la cárcel. La historia da un giro completo en una sola conversación. Antes José contaba sueños en los que él era el centro. Ahora escucha los de otro y piensa en cómo dar de comer a todo un país.",
            question: "¿Qué te gustaría ir preparando para más adelante?",
          },
          {
            key: "jose/5", ref: "GEN 45:1-8", title: "Yo soy José",
            setting: "El hambre ha llegado y los hermanos de José viajan a Egipto a comprar trigo. Se han inclinado ante el gobernador sin reconocerlo. José ha comprobado que ya no son los mismos.",
            why: "Qué hace José cuando los tiene delante",
            meaning: "José tiene todo el poder y ellos no saben quién es. Podría vengarse sin que nadie se lo impidiera. Hace salir a la gente, llora tan fuerte que lo oyen fuera y dice: «Yo soy José». Lo primero que pregunta es si su padre vive. Ellos se quedan sin palabras, con miedo. José les pide que se acerquen y no esconde lo ocurrido: es el hermano al que vendieron. Pero mira su vida entera y encuentra en ella un sentido: ha llegado hasta allí «para preservación de vida», para que haya pan. Es una conclusión suya, después de más de veinte años y de muchas lágrimas. El texto no la convierte en una obligación para quien sufre.",
            question: "¿Qué ves hoy de otra manera, ahora que ha pasado el tiempo?",
          },
        ],
      },
    ],
  },
  {
    id: "egipto", name: "Salir de Egipto",
    about: "Un pueblo esclavo que escapa, cruza el desierto y aprende a vivir en libertad.",
    stages: [
      {
        id: "moises", name: "Moisés", about: "Un niño salvado del río que vuelve para sacar a su pueblo de Egipto.",
        days: [
          {
            key: "moises/1", ref: "EXO 2:1-10", title: "El niño del río",
            setting: "Siglos después de José, los israelitas son esclavos en Egipto. El faraón teme que sean demasiados y ha mandado echar al río a los varones que nazcan y dejar vivir a las niñas.",
            why: "Quiénes salvan a Moisés",
            meaning: "En esta historia casi todo lo hacen mujeres. Una madre esconde a su hijo tres meses y, cuando ya no puede más, le prepara una cesta impermeable. Una hermana se queda «a lo lejos» para ver qué pasa. La hija del faraón encuentra al niño, sabe perfectamente que es hebreo y se compadece de él. Está desobedeciendo a su propio padre. Entonces la hermana actúa con mucha rapidez: ofrece buscar a una mujer que lo críe, y trae a la madre. Así, la madre acaba cobrando por cuidar a su propio hijo. Nadie se enfrenta al faraón cara a cara. Le estropean el plan con valor, con ingenio y con compasión, cada una desde su sitio.",
            question: "¿Quién te cuidó sin que casi nadie lo supiera?",
          },
          {
            key: "moises/2", ref: "EXO 3:1-14", title: "La zarza que arde",
            setting: "Moisés creció en el palacio, mató a un egipcio que golpeaba a un esclavo y tuvo que huir. Lleva años de pastor en el desierto, con otra familia y otra vida.",
            why: "Por qué Moisés no quiere ir",
            meaning: "Moisés se acerca por curiosidad: un arbusto arde y no se quema. Allí oye su nombre y una frase importante: Dios ha visto la opresión de su pueblo y ha oído «su clamor». Parece que por fin alguien va a arreglarlo. Entonces llega la sorpresa: el enviado es él. Moisés contesta: «¿Quién soy yo, para que vaya a Faraón...?». No le responden hablando de sus cualidades. Le dicen «yo seré contigo». Después pregunta por el nombre de Dios y recibe una respuesta misteriosa: «YO SOY EL QUE SOY». Se ha entendido de muchas formas: el que existe, el que estará, el que no se deja encerrar en un nombre. Moisés seguirá poniendo pegas un buen rato.",
            question: "¿Qué tarea te ha venido grande y la hiciste igualmente?",
          },
          {
            key: "moises/3", ref: "EXO 14:10-22", title: "El mar se abre",
            setting: "Tras diez plagas, el faraón ha dejado salir a los israelitas. Luego se arrepiente y los persigue con su ejército. Tienen el mar delante y los carros detrás.",
            why: "Qué pasa cuando no hay salida",
            meaning: "El pueblo acaba de quedar libre y, al primer susto, echa de menos la esclavitud. Preguntan con amargura si «no había sepulcros en Egipto». El miedo hace que lo de antes parezca mejor de lo que era. Moisés les dice que no teman y que esperen. La respuesta de Dios es casi lo contrario: «di a los hijos de Israel que marchen». Hay un tiempo para la calma y otro para echar a andar, y aquí van casi seguidos. El agua no se aparta en un segundo. Sopla el viento «toda aquella noche», mientras la nube los protege. Cruzan de noche y con miedo. La salida de Egipto es lo que el pueblo judío recuerda cada año en su Pascua.",
            question: "¿Qué paso diste con miedo y te alegras de haber dado?",
          },
        ],
      },
      {
        id: "desierto", name: "En el desierto", about: "Pan para cada día, diez mandamientos y un ídolo de oro.",
        days: [
          {
            key: "desierto/1", ref: "EXO 16:11-21", title: "Pan por la mañana",
            setting: "Ha pasado un mes desde la salida de Egipto y se ha acabado la comida. La gente protesta: allí, al menos, comían hasta hartarse.",
            why: "Por qué el pan no se podía guardar",
            meaning: "El pueblo se queja y, en lugar de un castigo, recibe comida. Por la mañana encuentran en el suelo algo desconocido y preguntan «¿Qué es esto?». De ahí viene, según el relato, la palabra maná. Hay reglas: cada familia recoge lo que necesita. Al medirlo, «no sobraba al que había recogido mucho», ni le faltaba a quien había recogido poco. Y no se guarda: lo que se deja para el día siguiente se estropea. Venían de Egipto, donde les habían obligado a construir ciudades para guardar las provisiones del faraón. Aquí aprenden otra manera de vivir: que haya para todos, que nadie acumule y que mañana se vuelva a confiar. No era fácil, y algunos no hicieron caso.",
            question: "¿Qué te basta para hoy?",
          },
          {
            key: "desierto/2", ref: "EXO 20:1-17", title: "Los diez mandamientos",
            setting: "El pueblo acampa al pie del monte Sinaí. Entre truenos y humo, reciben las normas para vivir juntos ahora que ya no son esclavos.",
            why: "Por qué empiezan hablando de Egipto",
            meaning: "Antes de dar ninguna orden, el texto recuerda algo: «te saqué de la tierra de Egipto, de casa de siervos». Primero viene la libertad y después las normas. Se dirigen a personas que hasta hace poco obedecían a un amo. Las primeras tratan de Dios: no tener otros dioses, no inclinarse ante imágenes, no usar su nombre en vano. Las demás protegen a la gente: los padres, la vida, la pareja, los bienes, la verdad. En medio está el descanso, y es para todos, también para el criado, el extranjero y los animales. Un esclavo no descansaba nunca. La última es distinta, porque no habla de lo que se hace, sino de lo que se desea. Ahí empieza muchas veces todo lo demás.",
            question: "¿Cuándo descansas de verdad?",
          },
          {
            key: "desierto/3", ref: "EXO 32:1-14", title: "El becerro de oro",
            setting: "Moisés lleva cuarenta días en el monte y nadie sabe nada de él. Abajo, la gente se pone nerviosa y acude a su hermano Aarón.",
            why: "Por qué fabrican un dios que se pueda ver",
            meaning: "El problema empieza con una espera larga. Moisés no vuelve y el pueblo quiere algo que pueda ver y tocar. Aarón no los frena: pide el oro, hace la figura y hasta convoca una fiesta. Lo llaman el dios que los sacó de Egipto, cuando lo acaban de fabricar ellos. La segunda parte sorprende todavía más. Dios está dispuesto a acabar con ellos y Moisés le lleva la contraria. No los defiende diciendo que son buenos. Le recuerda sus propias promesas y le pide: «Vuélvete del furor de tu ira». El texto dice que Dios «se arrepintió». A mucha gente le extraña esa palabra. Muestra a alguien que escucha y a un Moisés que no acepta salvarse él solo.",
            question: "¿Qué haces cuando una espera se alarga demasiado?",
          },
        ],
      },
      {
        id: "jerico", name: "Jericó", about: "Una mujer que esconde a dos espías y una muralla que cae.",
        days: [
          {
            key: "jerico/1", ref: "JOS 2:1-14", title: "Rahab y los espías",
            setting: "Han pasado cuarenta años y Moisés ha muerto. Josué dirige al pueblo, que está a punto de entrar en Canaán. La primera ciudad del camino es Jericó.",
            why: "Por qué una vecina de Jericó ayuda a los de fuera",
            meaning: "Los espías se alojan en casa de Rahab, una prostituta que vive en la ciudad. El rey manda buscarlos y ella los esconde entre el lino de la azotea. Miente por ellos y se juega la vida. Después explica por qué: ha oído lo que pasó en el mar y cree que ese Dios «es Dios arriba en los cielos y abajo en la tierra». También es práctica. Pide un trato: ella los ha tratado bien y quiere que salven a sus padres, a sus hermanos y a todos los suyos. Una mujer a la que muchos mirarían mal es la que mejor entiende lo que ocurre. El evangelio de Mateo la nombra siglos después entre los antepasados de Jesús.",
            question: "¿De quién recibiste ayuda cuando menos lo esperabas?",
          },
          {
            key: "jerico/2", ref: "JOS 6:12-20", title: "Siete vueltas a la muralla",
            setting: "Jericó ha cerrado sus puertas. Los israelitas tienen una orden extraña: dar una vuelta a la ciudad cada día, sin hablar ni gritar, mientras suenan los cuernos.",
            why: "Qué cuenta este relato y qué cuesta leer en él",
            meaning: "No es un ataque normal. Durante seis días solo caminan y tocan los cuernos. El séptimo dan siete vueltas, gritan «y el muro cayó a plomo». El relato quiere dejar claro que la ciudad no se gana con la fuerza del ejército. Se salvan Rahab y su familia, como le habían prometido. Hay algo que no conviene saltarse: el versículo siguiente dice que mataron a todos los demás. Es una de las partes más duras de la Biblia. Muchos creyentes la leen como el lenguaje de guerra de su época, exagerado a propósito, y no como un ejemplo. Otros ven un juicio de aquel momento. Los arqueólogos tampoco se ponen de acuerdo sobre si hubo entonces una muralla.",
            question: "¿Qué parte de esta historia te cuesta más?",
          },
        ],
      },
    ],
  },
  {
    id: "reyes", name: "Reyes y profetas",
    about: "Un pastor que llega a rey, una reina que se la juega y profetas que dudan, se cansan y discuten.",
    stages: [
      {
        id: "historia-rut", name: "Rut", about: "Una viuda extranjera que se queda cuando podía irse.",
        days: [
          {
            key: "historia-rut/1", ref: "RUT 1:1-22", title: "Volver a Belén",
            setting: "Antes de que Israel tenga reyes, el hambre obliga a una familia de Belén a emigrar a Moab. Allí todo sale mal.",
            why: "Qué hace Rut cuando todo se ha perdido",
            meaning: "En pocas líneas, Noemí pierde a su marido y a sus dos hijos. Decide volver a su tierra y pide a sus nueras que no la sigan. Lo hace por cariño: con ella no tienen futuro. Orfa la besa y se va. Rut no se mueve y dice una de las frases más recordadas de la Biblia: «donde quiera que tú fueres, iré yo». No le promete que todo irá bien. Le promete estar. Noemí llega a Belén y no disimula su dolor: cuenta que se fue llena y que vuelve vacía. Casi no parece darse cuenta de quién camina a su lado. El capítulo termina con un detalle pequeño: empieza la cosecha.",
            question: "¿Quién se quedó a tu lado cuando podía irse?",
          },
          {
            key: "historia-rut/2", ref: "RUT 2:1-23", title: "En el campo de Booz",
            setting: "Rut y Noemí han llegado a Belén sin nada. Es tiempo de siega, y los pobres pueden recoger las espigas que se quedan en el suelo.",
            why: "Cómo ayuda Booz sin humillar",
            meaning: "Rut no espera a que alguien le resuelva el día: pide permiso y se va a trabajar. Llega por casualidad al campo de Booz. Él pregunta quién es, se entera de lo que ha hecho por su suegra y decide ayudarla. Es interesante cómo lo hace. Le ofrece agua, comida y seguridad. Luego, sin que ella lo oiga, manda a sus trabajadores que dejen caer espigas a propósito y les dice: «no la avergoncéis». Así Rut se lleva mucho grano y también la sensación de habérselo ganado. Ella se extraña de tanta atención, «siendo yo extranjera». Por la noche, al ver todo lo que trae, Noemí vuelve a bendecir a alguien. Algo empieza a moverse.",
            question: "¿Quién te ayudó con tanta delicadeza que casi no lo notaste?",
          },
          {
            key: "historia-rut/3", ref: "RUT 3:1-18", title: "La era, de noche",
            setting: "La siega ha terminado. Noemí piensa en el futuro de Rut y recuerda que Booz es pariente suyo, así que podría casarse con ella y protegerlas a las dos.",
            why: "Por qué hacía falta tanto valor esa noche",
            meaning: "El plan de Noemí es arriesgado. Rut debe ir de noche al lugar donde Booz duerme junto al grano y tumbarse a sus pies. Si él la entendía mal, ella lo perdía todo. Cuando Booz se despierta y pregunta quién es, Rut va más allá de lo que le habían dicho. No espera instrucciones: le dice «extiende el borde de tu capa sobre tu sierva», que era pedirle matrimonio. Booz no se aprovecha. La llama «mujer virtuosa», la tranquiliza y cuida de su buen nombre. También es honrado: hay otro pariente con más derecho y tiene que hablar antes con él. No la deja ir con las manos vacías. Los dos pudieron hacer daño al otro y ninguno lo hizo.",
            question: "¿Cuándo te atreviste a pedir algo importante?",
          },
          {
            key: "historia-rut/4", ref: "RUT 4:1-22", title: "Una familia nueva",
            setting: "Booz ha prometido a Rut que arreglará el asunto ese mismo día. Va a la puerta de la ciudad, donde se cierran los tratos delante de testigos.",
            why: "Qué cambia para Noemí al final",
            meaning: "Booz hace las cosas a la vista de todos. El otro pariente quiere la tierra, pero se echa atrás cuando sabe que incluye casarse con Rut: teme salir perdiendo. Booz acepta las dos cosas. El final vuelve a Noemí, que al principio decía estar vacía. Ahora tiene un niño en brazos, y sus vecinas le recuerdan algo que ella no había dicho: Rut «te vale más que siete hijos». En una cultura que valoraba sobre todo a los varones, es un elogio enorme. En este libro apenas hay milagros ni grandes discursos. Hay personas corrientes que hacen un poco más de lo que les tocaba. De esa familia nacerá, dos generaciones después, el rey David.",
            question: "¿Qué parte de tu vida se volvió a llenar poco a poco?",
          },
        ],
      },
      {
        id: "david", name: "David", about: "Un pastor que vence a un gigante, perdona a un rey y luego cae muy bajo.",
        days: [
          {
            key: "david/1", ref: "1SA 16:1-13", title: "El hijo que faltaba",
            setting: "Israel ya tiene rey, Saúl, pero no ha funcionado. El profeta Samuel recibe un encargo secreto: buscar al siguiente en una familia de Belén.",
            why: "Por qué nadie había pensado en David",
            meaning: "Samuel ve al hijo mayor, alto y con buena planta, y cree que ya lo ha encontrado. Se equivoca. El texto da entonces la clave: «el hombre mira lo que está delante de sus ojos, mas Jehová mira el corazón». Pasan siete hermanos, uno tras otro, y ninguno es. Samuel tiene que preguntar si no hay más. Queda uno, el pequeño, y su padre no lo había llamado: está con las ovejas. Tienen gracia dos cosas. Samuel no deja que nadie se siente hasta que llegue. Y el texto, después de decir que la apariencia no importa, cuenta que David era guapo. Pero lo eligen por otra razón. Pasarán años hasta que reine.",
            question: "¿Quién vio en ti algo que los demás no veían?",
          },
          {
            key: "david/2", ref: "1SA 17:32-50", title: "Una honda y cinco piedras",
            setting: "Los israelitas están en guerra con los filisteos. Cada día un soldado enorme, Goliat, reta a quien se atreva a pelear con él. Nadie sale.",
            why: "Por qué David se quita la armadura",
            meaning: "David es muy joven y solo había ido a llevar comida a sus hermanos. Saúl intenta ayudarlo como sabe: le pone su propia armadura. David prueba a andar y no puede, «porque nunca lo practiqué». Se la quita y vuelve a lo que conoce: un bastón, una honda y cinco piedras del arroyo. No era un juguete. La honda era un arma peligrosa, y él ya se había enfrentado a leones y osos para defender al rebaño. Su confianza viene de ahí, de lo que ya ha vivido, y de su fe: «Jehová no salva con espada y lanza». Goliat se burla y dura muy poco. Hoy seguimos hablando de David contra Goliat cuando un pequeño se atreve con un grande.",
            question: "¿Qué sabes hacer tú que te sirve cuando algo te asusta?",
          },
          {
            key: "david/3", ref: "1SA 24:1-12", title: "En la cueva",
            setting: "David se ha hecho famoso y Saúl, por celos, quiere matarlo. Lo persigue con tres mil hombres por el desierto. David y los suyos se esconden en el fondo de una cueva.",
            why: "Por qué no aprovecha la ocasión",
            meaning: "Saúl entra solo en la cueva, sin sospechar quién hay dentro. Los amigos de David lo ven clarísimo: es un regalo del cielo, hazlo ahora. David se acerca en silencio y solo le corta un trozo del manto. Hasta eso le remuerde: «el corazón de David le golpeaba». Luego sale y se lo enseña a Saúl desde lejos, para que vea que pudo matarlo y no quiso. No dice que Saúl tenga razón. Le reprocha con claridad que lo persiga: «tú andas a caza de mi vida». Tampoco se fía ni vuelve con él. Renuncia a la venganza, pero mantiene la distancia. Que algo sea fácil y otros lo aplaudan no le basta para hacerlo.",
            question: "¿Cuándo te alegraste de no haberte vengado?",
          },
          {
            key: "david/4", ref: "2SA 12:1-13", title: "Tú eres ese hombre",
            setting: "David ya es rey. Se ha acostado con Betsabé, la mujer de un soldado suyo, y ha hecho que a él lo maten en la batalla. Cree que nadie se atreverá a decirle nada.",
            why: "Cómo se le dice la verdad a un rey",
            meaning: "Natán no entra acusando. Le cuenta un caso: un rico con muchas ovejas le quita a un pobre la única que tiene, a la que quería como a una hija. David se enfurece y exige justicia. Entonces oye: «Tú eres aquel hombre». Se ha condenado él mismo. Lo que sigue es duro. El rey más querido de Israel ha abusado de su poder, y el texto no lo tapa ni lo disculpa. David podría haber mandado matar al profeta. Dice solo «Pequé contra Jehová». Recibe perdón, pero lo que ha hecho tiene consecuencias graves en su familia, y las sufren también personas inocentes. El relato no lo presenta como un héroe perfecto.",
            question: "¿Quién puede decirte una verdad incómoda?",
          },
        ],
      },
      {
        id: "elias", name: "Elías", about: "Un profeta valiente que un día no puede más.",
        days: [
          {
            key: "elias/1", ref: "1KI 17:8-16", title: "Un puñado de harina",
            setting: "Hay una gran sequía en Israel. Elías la ha anunciado y el rey lo busca. Dios lo manda fuera del país, a casa de una viuda.",
            why: "Quién ayuda a quién en esta historia",
            meaning: "Elías llega con hambre y pide ayuda a la persona que menos tiene. La viuda recoge leña para cocinar lo último que queda, «un puñado de harina», y después esperar la muerte con su hijo. Él le pide que haga primero un pan para él. La petición suena casi cruel, pero viene con una promesa: la harina no se acabará. Ella se fía, aunque es extranjera y habla del Dios de Elías como de un Dios ajeno: «Jehová Dios tuyo». El milagro es discreto. La tinaja no se llena de golpe. Simplemente, cada día vuelve a haber bastante. El profeta sobrevive gracias a una mujer pobre, y ella y su hijo, gracias a él.",
            question: "¿Qué compartiste cuando tenías poco?",
          },
          {
            key: "elias/2", ref: "1KI 19:1-13", title: "Un susurro",
            setting: "Elías acaba de vencer a los profetas de otro dios delante de todo el pueblo, y después los ha matado. La reina Jezabel jura hacerle lo mismo, y él huye al desierto.",
            why: "Qué recibe Elías cuando no puede más",
            meaning: "Después de su mayor victoria, Elías se hunde. Se sienta bajo un arbusto y pide morir: «Baste ya». No recibe un sermón. Un ángel lo toca y le da pan y agua, dos veces, y lo deja dormir. Le dice: «gran camino te resta». Primero se atiende el cuerpo. Solo después llega la conversación, en una cueva, y Elías puede desahogarse: se siente solo y perseguido. Pasan un viento fortísimo, un terremoto y un fuego, y en ninguno está Dios. Después viene «un silbo apacible y delicado», casi un silencio. El texto habla del agotamiento de alguien valiente sin reprochárselo. Quien se sienta así hoy merece también ayuda, y contárselo a alguien es un buen comienzo.",
            question: "¿Qué te repone cuando estás sin fuerzas?",
          },
        ],
      },
      {
        id: "ester", name: "Ester", about: "Una reina que guarda un secreto y tiene que elegir si habla.",
        days: [
          {
            key: "ester/1", ref: "EST 4:1-16", title: "Para una hora como esta",
            setting: "Ester es judía y se ha casado con el rey de Persia, que no lo sabe. Amán, el hombre más poderoso de la corte, ha conseguido una orden para matar a todos los judíos.",
            why: "Por qué duda Ester antes de hablar",
            meaning: "Ester vive en el palacio y tarda en enterarse de lo que pasa fuera. Su primo Mardoqueo le pide que hable con el rey. Ella le explica el peligro: quien se presenta sin que lo llamen puede morir, y hace un mes que no la llaman. No es una excusa, es verdad. Mardoqueo le contesta que callar tampoco la salvará y le deja una pregunta: «¿Y quién sabe si para esta hora te han hecho llegar al reino?». No lo afirma, solo lo plantea. Ester decide ir. Antes pide a los suyos que ayunen con ella tres días: no quiere hacerlo sola. Curiosamente, en todo el libro, en hebreo, no se nombra a Dios ni una vez.",
            question: "¿Cuándo tuviste que hablar aunque te diera miedo?",
          },
          {
            key: "ester/2", ref: "EST 7:1-10", title: "La petición de la reina",
            setting: "El rey ha recibido bien a Ester. En vez de pedirle nada, ella lo invita a un banquete con Amán, y luego a otro. Amán está encantado y ya prepara una horca para Mardoqueo.",
            why: "Cómo dice Ester lo que nadie se atrevía a decir",
            meaning: "Ester ha sabido esperar el momento. El rey le ofrece hasta la mitad del reino, y ella pide algo mucho más básico: «séame dada mi vida». Al decirlo descubre su secreto: ella es una de las personas condenadas. El rey se enfada como si no tuviera nada que ver, aunque fue él quien le dejó su anillo a Amán para sellar la orden, sin preguntar mucho. Ester señala a Amán, y todo se da la vuelta. Acaba colgado «en la horca que él había hecho aparejar» para Mardoqueo. Es el final que espera quien escucha la historia, aunque sea violento. Los judíos celebran esta historia cada año en la fiesta de Purim, con disfraces, dulces y mucho ruido cuando se nombra a Amán.",
            question: "¿Qué te ayuda a encontrar el momento para decir algo difícil?",
          },
        ],
      },
      {
        id: "jeremias", name: "Jeremías", about: "Un profeta que se queja, quiere callarse y no puede.",
        days: [
          {
            key: "jeremias/1", ref: "JER 1:4-10", title: "No sé hablar",
            setting: "Estamos unos seiscientos años antes de Jesús. El reino de Judá vive sus últimas décadas, entre imperios enormes. Jeremías es un joven de una familia de sacerdotes.",
            why: "Qué le contestan cuando dice que no vale",
            meaning: "Jeremías oye que Dios lo conocía desde antes de nacer y que tiene una tarea para él. Su reacción es muy humana: «no sé hablar, porque soy niño». No le llevan la contraria diciéndole que habla muy bien. Le contestan con una promesa parecida a la que recibió Moisés: «contigo soy para librarte». Después le tocan la boca, un gesto para decirle que las palabras no saldrán solo de él. La tarea se resume en seis verbos. Cuatro son de derribar y dos de construir: «para edificar y para plantar». Eso anuncia cómo será su vida: tendrá que decir muchas cosas que nadie quiere oír antes de poder hablar de esperanza.",
            question: "¿Qué tarea te ha venido grande alguna vez?",
          },
          {
            key: "jeremias/2", ref: "JER 18:1-6", title: "El taller del alfarero",
            setting: "Jeremías ya lleva años hablando en público. Esta vez no recibe un discurso, sino una dirección: tiene que ir a un taller y mirar.",
            why: "Qué ve Jeremías en el taller",
            meaning: "Era una escena normal: un alfarero trabaja el barro en la rueda. La pieza se estropea «en la mano del alfarero». Él no la tira ni se enfada. Con el mismo barro empieza otra, como mejor le parece. Entonces llega la comparación: el pueblo es como ese barro. Puede sonar a amenaza, porque habla del poder de quien moldea. También se puede oír como un alivio: que algo haya salido mal no quiere decir que ya no sirva. El texto habla a un país entero, no a una persona suelta, aunque muchos lo han leído también para su propia vida. Jeremías aprendió eso mirando trabajar a alguien con las manos.",
            question: "¿Qué cosa tuya salió mal y luego pudiste rehacer?",
          },
          {
            key: "jeremias/3", ref: "JER 20:7-9", title: "Fuego en los huesos",
            setting: "Por decir lo que nadie quería oír, a Jeremías lo han golpeado y lo han dejado una noche atado en un cepo. Al salir, reza.",
            why: "Cómo reza alguien que está harto",
            meaning: "Esta oración no tiene buenos modales. «Alucinásteme» quiere decir aquí que Dios lo engañó, o que lo convenció. Jeremías siente que Dios lo ha metido en un lío, que ha podido con él y que ahora todos se ríen. Decide dejarlo: no hablará más. Pero tampoco puede, porque callar le quema por dentro, como «un fuego ardiente metido en mis huesos». No hay una respuesta que lo arregle. Unos versículos después canta alabanzas, y enseguida maldice el día en que nació. La Biblia ha guardado estas palabras sin corregirlas. Para mucha gente es un alivio encontrarlas ahí: quejarse, y quejarse mucho, también puede ser una forma de rezar.",
            question: "¿Con quién puedes quejarte sin que te corrija?",
          },
          {
            key: "jeremias/4", ref: "JER 29:4-14", title: "Carta a los desterrados",
            setting: "Babilonia ha vencido a Judá y se ha llevado a miles de personas, a más de mil kilómetros de camino. Algunos les dicen que volverán enseguida. Jeremías les escribe desde Jerusalén.",
            why: "Qué se hace cuando la espera va a ser larga",
            meaning: "La carta empieza con algo difícil: vais a estar allí mucho tiempo. Setenta años significa que casi ninguno de los que la leen volverá. A partir de ahí da consejos prácticos: haced casas, plantad huertos, formad familias. Y pide algo casi increíble, que recen por la ciudad del enemigo, «porque en su paz tendréis vosotros paz». Solo después llega la frase más famosa, la de los «pensamientos de paz, y no de mal». Leída entera, la carta no promete una solución rápida. Dice que se puede vivir bien mientras se espera, que no hay que creer a quien vende plazos cortos y que el final está en buenas manos.",
            question: "¿Qué podrías plantar ahora, aunque tarde en dar fruto?",
          },
          {
            key: "jeremias/5", ref: "LAM 3:19-26", title: "Nuevas cada mañana",
            setting: "Jerusalén ha sido destruida y el templo, quemado. Lamentaciones es un libro de cinco poemas que lloran esa pérdida. Estamos justo en el centro.",
            why: "De dónde sale la esperanza en medio de tanto dolor",
            meaning: "Quien habla recuerda lo que ha pasado y le sabe amargo, como «el ajenjo» y «la hiel». No intenta olvidarlo. Hace otra cosa: decide traer también a la memoria algo distinto. «Esto reduciré a mi corazón, por lo cual esperaré», dice, que hoy sería: voy a pensar en esto, y por eso tengo esperanza. Lo que recuerda es que sigue vivo y que la misericordia de Dios es nueva «cada mañana». «Salud» quiere decir aquí salvación, ayuda. No es un final feliz: el poema sigue y vuelve a llorar, y el libro acaba con una queja sin respuesta. Es más bien un respiro en medio de la noche. Dice que el dolor y la esperanza pueden estar en la misma página.",
            question: "¿Qué te gustaría recordar mañana al levantarte?",
          },
        ],
      },
      {
        id: "daniel", name: "Daniel", about: "Un rey atrapado por su propia ley y un hombre que no deja de rezar.",
        days: [
          {
            key: "daniel/1", ref: "DAN 6:16-23", title: "El foso de los leones",
            setting: "Daniel es uno de los desterrados y ha llegado a ser uno de los tres hombres con más poder después del rey Darío. Unos compañeros envidiosos consiguen una ley que prohíbe rezar a nadie que no sea el rey. Daniel sigue rezando.",
            why: "Quién pasa peor la noche",
            meaning: "El rey aprecia a Daniel, pero ha firmado la ley y no puede cambiarla. Antes de que cierren el foso con una piedra, le dice: «El Dios tuyo, a quien tú continuamente sirves, él te libre». Luego el relato no se queda con los leones: sigue al rey. Es él quien no cena, no quiere música y no duerme. Al amanecer corre y pregunta con voz triste si sigue vivo. Daniel contesta tranquilo, incluso con cortesía. Muchos creen que el libro se escribió, o se terminó, en una época de persecución, para dar ánimo a quienes sufrían por su fe. No cuenta que a los fieles nunca les pase nada, porque muchos no se salvaron. Cuenta que la ley injusta no tuvo la última palabra.",
            question: "¿Qué costumbre buena no dejarías aunque te presionaran?",
          },
        ],
      },
      {
        id: "jonas", name: "Jonás", about: "Le piden ir a Nínive y coge un barco hacia el otro lado.",
        days: [
          {
            key: "jonas/1", ref: "JON 1:1-16", title: "Huir por mar",
            setting: "Nínive es una gran ciudad de Asiria, el imperio que aterroriza a Israel. Dios le pide a Jonás, un profeta, que vaya a denunciar su maldad.",
            why: "Por qué Jonás huye de su propio encargo",
            meaning: "Moisés y Jeremías pusieron pegas y luego obedecieron. Jonás no discute: paga un billete y se va en dirección contraria. Todavía no sabemos por qué; lo dirá al final. La tormenta alcanza a todos, no solo a él. Los marineros rezan, tiran la carga y buscan soluciones, mientras Jonás duerme en el fondo del barco. Un extranjero tiene que despertarlo para que rece: «¿Qué tienes, dormilón?». Cuando reconoce que la culpa es suya, propone que lo tiren al agua. Los marineros intentan antes remar hasta la costa, porque no quieren cargar con su muerte. El relato está lleno de sorpresas: los de fuera se portan mejor que el profeta.",
            question: "¿De qué has intentado escapar alguna vez?",
          },
          {
            key: "jonas/2", ref: "JON 2:1-10", title: "Dentro del pez",
            setting: "Los marineros han echado a Jonás al mar y la tormenta se ha calmado. Lo que parece el final es otra cosa.",
            why: "Qué hace el pez en realidad: tragarlo o salvarlo",
            meaning: "Solemos pensar en el pez como un castigo. En el relato es lo que evita que Jonás se ahogue. Allí, a oscuras, por fin reza, cosa que no había hecho en el barco. Su oración es un poema sobre hundirse: el agua lo rodea, tiene algas en la cabeza y baja «a las raíces de los montes». Lo cuenta en pasado, como quien ya se sabe a salvo: «tú sacaste mi vida de la sepultura». Da gracias y promete cumplir. Aun así, no dice ni una palabra sobre Nínive, ni pide perdón por haber huido. El problema sigue ahí. Pasa tres días sin poder ir a ningún lado, y después vuelve a tierra firme.",
            question: "¿Qué te ayudó cuando sentías que te hundías?",
          },
          {
            key: "jonas/3", ref: "JON 3:1-10", title: "Una ciudad que cambia",
            setting: "Jonás está otra vez en tierra. Recibe el mismo encargo, casi con las mismas palabras, y esta vez va.",
            why: "Qué pasa cuando el enemigo escucha",
            meaning: "Hay una segunda oportunidad, y no solo para Nínive: Jonás es el primero que la recibe. Hace lo mínimo. La ciudad se tarda «tres días de camino» en recorrerla, y él anda uno y dice una sola frase. No explica nada ni ofrece una salida. Y, sin embargo, funciona. Creen desde el más importante hasta el más pequeño, y el rey se baja del trono y se sienta en la ceniza. No tiene ninguna garantía y solo se pregunta «¿Quién sabe si se volverá y arrepentirá Dios?». Pide a su gente que deje la violencia. Dios ve lo que hacen y cambia de idea. Para quien escuchaba esta historia, era como oír que el peor enemigo había pedido perdón en serio.",
            question: "¿En qué notas tú que alguien ha cambiado de verdad?",
          },
          {
            key: "jonas/4", ref: "JON 4:1-11", title: "El enfado de Jonás",
            setting: "Nínive se ha salvado. Cualquier profeta estaría contento de que le hubieran hecho caso.",
            why: "Por qué le molesta que Dios perdone",
            meaning: "Ahora sabemos por qué huyó. No era miedo: sabía que Dios era capaz de perdonar a sus enemigos. Usa como reproche una de las frases más bonitas de la Biblia: «sabía yo que tú eres Dios clemente y piadoso». Está tan enfadado que quiere morirse. Dios no le grita. Le hace preguntas y le da una planta que le hace sombra. Al día siguiente la planta se seca, y Jonás se disgusta muchísimo por ella. Ahí está la comparación: le da pena una planta que duró un día, ¿y no iba a dar pena una ciudad con tanta gente, «y muchos animales»? El libro termina con esa pregunta. Jonás no llega a contestar.",
            question: "¿Te ha costado alguna vez alegrarte de que a alguien le fuera bien?",
          },
        ],
      },
    ],
  },
  {
    // Los salmos abren la parte aunque Job vaya antes en la Biblia: es más amable empezar por ellos.
    id: "poemas", name: "Poemas y consejos",
    about: "Los salmos más leídos, consejos para hablar mejor y dos libros que hacen preguntas difíciles.",
    stages: [
      {
        id: "salmos", name: "Salmos", about: "Poemas para rezar con alegría, con miedo, con asombro o sin fuerzas.",
        days: [
          {
            key: "salmos/1", ref: "PSA 1:1-3", title: "Un árbol junto al agua",
            setting: "Los salmos son ciento cincuenta oraciones y canciones, reunidas durante siglos. Este es el primero y hace de puerta de entrada.",
            why: "Qué hace feliz a una persona, según el primer salmo",
            meaning: "El salmo empieza felicitando a alguien. «Bienaventurado» quiere decir dichoso, afortunado. Primero dice lo que esa persona no hace, con tres pasos que van de menos a más: andar con quien hace daño, pararse con ellos y acabar sentado a su mesa. Uno no suele cambiar de golpe, sino poco a poco. Después dice lo que sí hace: vuelve una y otra vez a una enseñanza que le gusta. Entonces llega la imagen, «el árbol plantado junto a arroyos de aguas». Tiene las raíces en buen sitio: no se seca y da fruto cuando toca. El final dice que todo lo que haga prosperará. No siempre pasa, y otros salmos se quejan justo de eso; aquí se habla sobre todo de dónde bebe cada uno.",
            question: "¿Qué te nutre en esta etapa?",
          },
          {
            key: "salmos/2", ref: "PSA 8:3-9", title: "Mirar el cielo",
            setting: "Alguien mira el cielo de noche, en un lugar sin luces eléctricas. Se ven miles de estrellas.",
            why: "Cómo se puede ser tan pequeño y tan importante a la vez",
            meaning: "Quien reza mira la luna y las estrellas y le sale una pregunta: «¿Qué es el hombre, para que tengas de él memoria?». Aquí hombre quiere decir ser humano, cualquiera. Ante algo tan grande, lo normal sería sentirse nada. El salmo reconoce esa pequeñez y añade lo contrario: al ser humano se le ha dado un sitio de honor, «coronástelo de gloria». Las dos cosas son verdad a la vez. Después nombra lo que queda a su cuidado: ovejas, bueyes, aves, peces. No es un permiso para destrozarlo; en la Biblia, quien gobierna debe cuidar. El poema no contesta del todo la pregunta. Termina volviendo a admirarse, que quizá era lo que buscaba desde el principio.",
            question: "¿Cuándo fue la última vez que algo te asombró?",
          },
          {
            key: "salmos/3", ref: "PSA 23:1-6", title: "El pastor",
            setting: "Es seguramente el salmo más conocido. Se lee en bodas, en hospitales y en despedidas. La tradición lo une a David, que de joven fue pastor.",
            why: "Qué cambia justo en la mitad del salmo",
            meaning: "La primera mitad es tranquila: pasto, agua y buen camino. El rebaño no tiene que saber la ruta, solo seguir a quien la conoce. En ese trozo se habla del pastor en tercera persona: él me guía. Entonces llega el valle oscuro y cambia una palabra pequeña: «porque tú estarás conmigo». Cuando aparece el peligro, deja de hablar de él y empieza a hablar con él. El salmo no dice que quien confía se libre de los valles. Dice que no los cruza solo. Al final cambia la imagen: hay una mesa puesta y una copa que rebosa, y los enemigos siguen ahí, mirando. La calma no llega porque hayan desaparecido los problemas.",
            question: "¿Qué imagen del salmo se te queda?",
          },
          {
            key: "salmos/5", ref: "PSA 42:1-5", title: "Sed",
            setting: "Quien escribe está lejos de su tierra y del templo. Se acuerda de las fiestas y de la gente, y a su alrededor se burlan de él.",
            why: "Cómo se reza cuando Dios parece estar lejos",
            meaning: "Empieza con un animal buscando agua en una tierra seca. Así echa de menos a Dios: no como una idea, sino como una necesidad del cuerpo. Apenas come: «Fueron mis lágrimas mi pan de día y de noche». Le duele sobre todo una pregunta que oye a todas horas: «¿Dónde está tu Dios?». Unos versículos después, él mismo le pregunta a Dios por qué lo ha olvidado. No finge estar bien. Recuerda tiempos mejores, y eso le ayuda y le entristece a la vez. Al final se habla a sí mismo con cariño: «¿Por qué te abates, oh alma mía?». Se anima a esperar, aunque todavía no note nada. El salmo enseña que la fe también puede tener forma de sed.",
            question: "¿Qué echas de menos?",
          },
          {
            key: "salmos/6", ref: "PSA 121:1-8", title: "Alzar los ojos",
            setting: "Es una canción de viaje. La cantaban quienes subían a pie a Jerusalén, por caminos con calor, piedras y ladrones.",
            why: "Qué pide quien sale de viaje",
            meaning: "El viajero mira los montes que tiene que cruzar y se pregunta quién le va a ayudar. En un camino así, los peligros son muy concretos: resbalar, el sol del mediodía, la noche. El salmo los va nombrando uno a uno. La palabra que más repite es guardar, que aquí significa vigilar, cuidar. Hay una imagen muy sencilla: alguien que hace guardia y no se duerme, para que los demás descansen. «No se adormecerá ni dormirá». Acaba con «tu salida y tu entrada», una forma de decir la vida diaria entera. Hoy muchas personas lo rezan antes de un viaje, de una operación o cuando alguien se va de casa. Es una oración de confianza; no garantiza que nada malo vaya a pasar.",
            question: "¿De dónde suele venir tu ayuda?",
          },
        ],
      },
      {
        id: "proverbios", name: "Proverbios", about: "Frases cortas y antiguas sobre cómo hablarnos.",
        days: [
          {
            key: "palabras/2", ref: "PRO 15:1-4", title: "La respuesta blanda",
            setting: "Proverbios es una colección de frases cortas, pensadas para aprenderlas de memoria. Muchas las usaban los padres y maestros para enseñar a los jóvenes a vivir.",
            why: "Por qué el tono pesa tanto como las palabras",
            meaning: "Tres de los cuatro versículos hablan de lo que sale por la boca. El otro recuerda que nada queda oculto. El primero lo ha comprobado cualquiera: «La blanda respuesta quita la ira». No va de tener razón ni de callarse: una discusión se puede apagar o avivar según cómo se conteste. El cuarto compara una palabra sana con un «árbol de vida»: da sombra, fruto y dura mucho. La palabra retorcida, en cambio, rompe por dentro. Son observaciones, no promesas: habrá quien siga gritando aunque le contestes bien, y eso no es culpa tuya. El proverbio se fija solo en la parte que está en nuestra mano.",
            question: "¿Qué frase habrías dicho de otra forma?",
          },
          {
            key: "palabras/3", ref: "PRO 18:13-15", title: "Responder antes de oír",
            setting: "Más consejos del mismo libro. El primero y el último hablan de escuchar. El del medio, de un dolor que no se ve.",
            why: "Qué se pierde al contestar demasiado pronto",
            meaning: "El primero es directo: a quien contesta antes de escuchar «le es fatuidad y oprobio», es decir, queda como un necio y le da vergüenza después. Todos hemos dado un consejo a alguien que aún no había terminado de contar su problema. El segundo habla de otra cosa, pero ayuda a entender por qué escuchar importa tanto. Una enfermedad se puede llevar si hay ánimo, pero «¿quién soportará al ánimo angustiado?». Hay dolores que no se ven, y solo se conocen si se da tiempo a que salgan. El tercero lo cierra: la persona sensata sigue buscando, y su oído es la herramienta. En este libro, saber no es tener respuestas para todo. Es seguir queriendo aprender.",
            question: "¿Qué pregunta podrías hacer antes de opinar?",
          },
          {
            key: "palabras/7", ref: "PRO 12:18-20", title: "La lengua que cura",
            setting: "Son otras tres frases de la misma colección. Cada una pone dos cosas frente a frente, y la segunda mitad contesta a la primera.",
            why: "Cómo una misma boca puede herir o curar",
            meaning: "La primera compara dos maneras de hablar. Hay palabras que entran como una espada: se dicen en un segundo y duelen años. Y las hay que son medicina. «Mas la lengua de los sabios es medicina» no quiere decir que sean palabras dulces; una medicina a veces sabe mal, pero busca que el otro se recupere. La segunda habla del tiempo: la mentira dura «un momento» y la verdad se queda. La tercera va más adentro y mira la intención: quien prepara el mal de otro vive con engaño, y quien busca el bien tiene alegría. Las tres juntas dan una prueba sencilla antes de hablar: si es verdad, si ayuda y para qué lo digo.",
            question: "¿Qué palabras te curaron alguna vez?",
          },
        ],
      },
      {
        id: "eclesiastes", name: "Eclesiastés", about: "Alguien que lo ha visto todo y habla sin adornos.",
        days: [
          {
            key: "eclesiastes/1", ref: "ECC 3:1-8", title: "Un tiempo para cada cosa",
            setting: "Eclesiastés es el libro de alguien que ha buscado sentido en el trabajo, el dinero y el placer. Desconfía de las respuestas fáciles.",
            why: "Qué dice de verdad este poema tan citado",
            meaning: "El poema pone en fila catorce parejas de contrarios: nacer y morir, plantar y arrancar, llorar y reír. Es una lista de la vida entera, sin esconder lo malo. No dice que todo sea igual de bueno ni que haya que buscar la guerra. Dice que la vida tiene momentos distintos y que no los elegimos todos. Hay «tiempo de callar, y tiempo de hablar», y lo difícil es saber en cuál estamos. A algunas personas les consuela: lo que ahora duele no durará siempre. A otras les inquieta: lo bueno tampoco. El libro deja las dos cosas ahí. Unas líneas después aconseja algo muy sencillo: disfrutar de la comida, de la bebida y del propio trabajo mientras se pueda.",
            question: "¿De qué es tiempo ahora en tu vida?",
          },
          {
            key: "eclesiastes/2", ref: "ECC 4:9-12", title: "Mejor dos que uno",
            setting: "El autor acaba de hablar de un hombre sin familia que trabaja sin parar y no sabe para quién. De ahí pasa a esta reflexión.",
            why: "Para qué sirve tener a alguien al lado",
            meaning: "Este pasaje se lee mucho en bodas, pero no habla de enamorados. Los ejemplos son de viaje: dos personas caminan, una se cae y la otra la levanta. Por la noche hace frío y se dan calor. Aparece un ladrón y entre las dos se defienden. Son razones prácticas, sin nada de romanticismo, y valen para una pareja, una hermana, un amigo o un compañero de trabajo. La frase más triste está en medio: «¡ay del solo! que cuando cayere, no habrá segundo que lo levante». No es un reproche a quien vive solo. Es un aviso para todos sobre lo que cuesta caerse sin nadie cerca. Termina con una cuerda de tres hilos, más difícil de romper.",
            question: "¿Quién te ha echado una mano alguna vez?",
          },
        ],
      },
      {
        id: "job", name: "Job", about: "Un hombre bueno lo pierde todo y se atreve a preguntar por qué.",
        days: [
          {
            key: "job/1", ref: "JOB 1:13-22", title: "El peor día",
            setting: "Job es un hombre bueno, rico y con una familia grande. En el cielo, un acusador dice que solo es bueno porque todo le va bien, y Dios le permite ponerlo a prueba. Job no sabe nada de esa conversación.",
            why: "Qué hace Job con una pérdida así",
            meaning: "Las malas noticias llegan una detrás de otra, sin dar un respiro. Primero pierde el ganado y a los criados que lo cuidaban; al final, a sus hijos. Job se levanta, se rasga la ropa y se afeita la cabeza: son los gestos de duelo de su época. No está tranquilo, está destrozado. Dice una frase muy citada: «Jehová dio, y Jehová quitó». Conviene saber que no es su última palabra. A partir del capítulo tres se queja, protesta y pide explicaciones durante muchas páginas. Al final del libro, Dios también corrige a Job, pero dice que ha hablado bien, y no los amigos que le decían que algo habría hecho. El libro rechaza una idea muy extendida: que quien sufre se lo ha buscado.",
            question: "¿Qué te ayudó, o te ayudaría, en un día muy difícil?",
          },
          {
            key: "job/2", ref: "JOB 38:1-11", title: "¿Dónde estabas tú?",
            setting: "Job ha pedido muchas veces que Dios le explique lo que le ha pasado. Sus amigos han hablado de más. Por fin llega la respuesta, desde una tormenta.",
            why: "Por qué Dios contesta con preguntas",
            meaning: "Job esperaba una explicación y recibe un paseo por el universo. «¿Dónde estabas cuando yo fundaba la tierra?». Las preguntas siguen: quién midió el mundo, quién le puso puertas al mar, quién le dijo «hasta aquí vendrás». Suena duro, y hay lectores a quienes esta respuesta no les convence. No aclara por qué ha sufrido. Tampoco le echa la culpa, y eso importa, porque es lo que hacían sus amigos. Le enseña un mundo enorme, hermoso y salvaje, que no gira a su alrededor. Y hay otra cosa: le contesta. Job quería que alguien lo escuchara, y al final dice que antes solo había oído hablar de Dios y que ahora lo ha visto.",
            question: "¿Qué pregunta llevas mucho tiempo sin poder contestar?",
          },
        ],
      },
    ],
  },
  {
    id: "jesus", name: "Jesús",
    about: "Su nacimiento, lo que enseñaba, las historias que contaba y sus últimos días.",
    stages: [
      {
        id: "nacimiento", name: "El nacimiento", about: "Un niño en un pesebre, unos pastores y unos sabios de lejos.",
        days: [
          {
            key: "nacimiento/1", ref: "LUK 2:1-20", title: "Una noche en Belén",
            setting: "El país está bajo el dominio de Roma. Lucas cuenta que el emperador quiere censar a la población y que cada familia tiene que apuntarse en su pueblo de origen.",
            why: "A quién le dan primero la noticia",
            meaning: "Lucas empieza por los poderosos: un emperador y un gobernador. Enseguida baja a una pareja que no encuentra sitio donde dormir. El niño nace y lo acuestan «en un pesebre», el cajón donde comen los animales. El texto no nombra una mula ni un buey: los añadió la tradición. La noticia no llega al palacio, sino a unos pastores que pasan la noche al raso, gente sencilla con un trabajo duro. Les dicen «No temáis» y les dan una señal muy poco solemne: un bebé envuelto en pañales. Ellos van, lo ven y lo cuentan. María, en cambio, guarda silencio y lo piensa. Son dos maneras distintas de recibir algo que supera a cualquiera.",
            question: "¿Qué noticia te cambió la vida en un día cualquiera?",
          },
          {
            key: "nacimiento/2", ref: "MAT 2:1-12", title: "Los sabios de Oriente",
            setting: "Es la historia que está detrás del día de Reyes. La cuenta solo Mateo. En Jerusalén manda Herodes, un rey que no tolera rivales.",
            why: "Por qué se asusta Herodes",
            meaning: "Mateo no dice que fueran reyes, ni que fueran tres, ni cómo se llamaban. Los llama magos: en su época, personas que estudiaban las estrellas. Son extranjeros y vienen de lejos. Preguntan por un rey recién nacido, y a Herodes, que ya ocupa el trono, eso le suena a amenaza: «se turbó». Los expertos de Jerusalén le dicen dónde tiene que nacer el Mesías. Luego llama a los magos en secreto y miente: dice que él también quiere ir a adorarlo. Cuando encuentran al niño le dan «oro e incienso y mirra», regalos dignos de un rey. Después, avisados en sueños de que no vuelvan a ver a Herodes, regresan «por otro camino». Buscaban a un rey y lo encontraron en una casa corriente.",
            question: "¿Qué has buscado durante mucho tiempo?",
          },
        ],
      },
      {
        id: "monte", name: "El Sermón del monte", about: "Siete fragmentos del discurso más conocido de Jesús.",
        days: [
          {
            key: "monte/1", ref: "MAT 5:1-12", title: "Bienaventurados",
            setting: "Jesús ya es conocido en Galilea y lo sigue mucha gente, con enfermos y curiosos. Sube a una ladera, se sienta y empieza a enseñar. En el texto, «hartos» quiere decir saciados, y «merced», recompensa.",
            why: "Por qué llama felices a los que lo pasan mal",
            meaning: "En aquel tiempo, como hoy, se consideraba afortunado al rico, al sano y al que mandaba. Jesús empieza su discurso más famoso felicitando a otros: a los pobres en espíritu, a «los que lloran», a los mansos. No dice que llorar sea bueno. Dice que esas personas no están olvidadas y que lo suyo va a cambiar: «ellos recibirán consolación». Luego pasa a quienes hacen algo por los demás: los que tienen compasión, los que no tienen doblez, los que ponen paz. Quienes escuchaban podían reconocer ecos de su Biblia: un salmo ya prometía la tierra a los mansos, e Isaías, consuelo a los que lloran. Es un comienzo pensado para levantar a la gente antes de pedirle nada.",
            question: "¿Qué frase te sorprende más?",
          },
          {
            key: "monte/2", ref: "MAT 5:13-16", title: "Sal y luz",
            setting: "Jesús sigue hablando en el monte. Acaba de felicitar a los que sufren y a los que ponen paz. Ahora les dice para qué sirven.",
            why: "Qué tienen en común la sal y la luz",
            meaning: "Jesús no usa cosas de lujo, sino dos que había en todas las casas. La sal daba sabor y conservaba la comida cuando no existían las neveras. La lámpara de aceite alumbraba la única habitación. Las dos tienen algo en común: no sirven para sí mismas. Nadie come sal sola ni enciende una luz para mirarla. Hacen falta en poca cantidad y se notan cuando faltan. También dice algo del presente: «Vosotros sois», no tendríais que ser. Se lo dice a pescadores y campesinos, no a personas importantes. Y pone un ejemplo absurdo, encender una lámpara y taparla con un cubo. No pide que presuman, sino que no escondan lo bueno que pueden dar.",
            question: "¿Dónde puedes aportar algo hoy?",
          },
          {
            key: "monte/3", ref: "MAT 5:38-48", title: "Más allá de devolver el golpe",
            setting: "En esta parte del discurso, Jesús repite varias veces: habéis oído esto, pero yo os digo algo más. Ahora toca la venganza.",
            why: "Qué quiere decir amar a un enemigo",
            meaning: "Es probablemente lo más difícil que dijo. Aquí amar no es sentir cariño, que no se puede mandar. Lo explica con verbos muy concretos: «haced bien a los que os aborrecen, y orad por» quienes os tratan mal. Los ejemplos salen de la vida bajo la ocupación romana: un soldado podía obligar a cualquiera a llevarle la carga una milla. Jesús propone hacer dos, y así decide uno mismo y no el que manda. Da una razón: el sol sale para «malos y buenos». Querer solo a quien nos quiere, dice, lo hace todo el mundo. Nada de esto obliga a quedarse donde alguien hace daño. Se puede no odiar y, a la vez, poner distancia o pedir ayuda.",
            question: "¿Qué te parece más difícil de este texto?",
          },
          {
            key: "monte/4", ref: "MAT 6:5-13", title: "Una oración breve",
            setting: "Algunos rezaban en la calle para que los vieran. Otros creían que cuantas más palabras, mejor. Jesús propone algo distinto.",
            why: "Qué pide el padrenuestro, frase a frase",
            meaning: "Primero hay un consejo: entra en tu cuarto y cierra la puerta. Rezar no es una actuación. Después viene la oración. Empieza por «Padre nuestro», una palabra de familia y en plural: nadie la reza solo para sí. La primera mitad mira hacia Dios: su nombre, su reino, su voluntad. La segunda baja a lo de cada día. Pide «nuestro pan cotidiano», el de hoy, no el de todo el año. Pide perdón y lo une a perdonar a otros. Y pide ayuda para no caer. No hay adornos ni frases difíciles. El final, «porque tuyo es el reino», falta en los manuscritos más antiguos: muchos protestantes lo rezan seguido y en la misa católica se dice un poco después.",
            question: "¿Qué frase dirías con tus propias palabras?",
          },
          {
            key: "monte/5", ref: "MAT 6:25-34", title: "Los lirios del campo",
            setting: "Entre quienes escuchan hay mucha gente que vive al día. Preocuparse por la comida y la ropa no es una manía: es su realidad.",
            why: "Qué se puede hacer con las preocupaciones",
            meaning: "«No os congojéis» quiere decir no os angustiéis. Más que regañar, Jesús invita a mirar. Señala los pájaros, que comen sin tener graneros, y las flores, que visten mejor que un rey. Luego hace una pregunta muy práctica: ¿quién ha conseguido vivir más, o crecer un poco, a fuerza de darle vueltas a las cosas? La angustia gasta mucho y arregla poco. No dice que no haya que trabajar. Su razón es otra: si Dios da de comer a los pájaros, más le importan las personas. Propone un orden: primero «el reino de Dios y su justicia», y después lo demás. Y termina con una frase muy realista: «basta al día su afán». Cada día trae bastante, así que mejor no sumarle el de mañana.",
            question: "¿Qué preocupación puedes dejar para mañana?",
          },
          {
            key: "monte/6", ref: "MAT 7:1-5", title: "La mota y la viga",
            setting: "El discurso se acerca al final. Jesús habla ahora de algo muy corriente: fijarse en los defectos de los demás.",
            why: "Por qué vemos mejor los fallos ajenos",
            meaning: "La imagen da risa y está hecha para eso: alguien con un madero en el ojo quiere quitarle a otro una mota de serrín. Jesús era carpintero, según Marcos, y conocía bien las dos cosas. Lo que critica no es tener opinión, ni distinguir lo que está bien de lo que está mal. Critica la doble medida: ser muy exigente con los demás y muy blando con uno mismo. «Con la medida con que medís, os volverán a medir». El orden que propone es claro. Primero, mirarse. Después, ayudar al otro con su mota, que también molesta. Quien ha tenido que quitarse algo del ojo sabe que hay que hacerlo con cuidado.",
            question: "¿A quién podrías mirar con más calma?",
          },
          {
            key: "monte/7", ref: "MAT 7:24-27", title: "La casa sobre la roca",
            setting: "Es el final del Sermón del monte. En lugar de un resumen, Jesús cuenta una historia de dos hombres que construyen.",
            why: "Qué es lo que mantiene la casa en pie",
            meaning: "Los que escuchaban lo entendían a la primera. En aquella tierra, muchos cauces están secos casi todo el año. Parecen un buen sitio para construir, llano y con arena, hasta que llueve de verdad y baja el agua. Las dos casas parecen iguales y a las dos les cae la misma tormenta. También los dos hombres han oído las mismas palabras. La diferencia es que uno «las hace». Saber algo y no ponerlo en práctica, dice Jesús, es construir sobre arena. El cimiento no se ve y cuesta más trabajo, y nadie te felicita por él cuando hace buen tiempo. No es una amenaza para quien lo está pasando mal: a la casa buena también le llueve.",
            question: "¿Qué cimientos cuidas en tu vida?",
          },
        ],
      },
      {
        id: "milagros", name: "Una tormenta y una mujer", about: "Miedo en una barca y alguien que se acerca sin que la vean.",
        days: [
          {
            key: "milagros/1", ref: "MAR 4:35-41", title: "La tormenta",
            setting: "Al acabar un día de mucho trabajo, Jesús y sus amigos cruzan en barca el lago de Galilea. Allí el viento se levanta de repente. Varios de ellos son pescadores y conocen el peligro.",
            why: "Por qué tienen más miedo cuando llega la calma",
            meaning: "La escena está contada como por alguien que estuvo allí: las olas entran en la barca, y él duerme en la parte de atrás, con la cabeza en una almohada. Lo despiertan con un reproche: «¿no tienes cuidado que perecemos?». Es una pregunta que mucha gente ha hecho alguna vez, con otras palabras: ¿es que no te importa? Jesús no contesta enseguida. Se levanta, riñe al viento y habla al mar como a alguien que hace demasiado ruido: «Calla, enmudece». Luego les pregunta por su miedo. Lo curioso es que, con el lago en calma, sienten más temor que antes. Ya no temen a la tormenta, sino a no saber quién va con ellos: «¿Quién es éste?». Marcos deja la pregunta abierta para quien lee.",
            question: "¿Quién te da calma cuando hay tormenta?",
          },
          {
            key: "milagros/2", ref: "MAR 5:25-34", title: "Tocar el manto",
            setting: "Jesús va de camino a casa de un hombre importante, cuya hija se muere. La multitud lo empuja por todos lados. Entre la gente hay una mujer que no quiere que la vean.",
            why: "Por qué se para Jesús a buscarla",
            meaning: "La mujer lleva doce años con hemorragias. Ha gastado todo su dinero en médicos y, lejos de mejorar, ha ido a peor. Además, según la ley de Moisés, un sangrado así la hacía impura para el culto. No era una culpa, pero complicaba el trato con los demás. Quizá por eso va por detrás. Toca la ropa de Jesús y nota que está curada. Quería irse sin decir nada. Pero Jesús se detiene, aunque hay prisa, y pregunta quién ha sido. Ella le cuenta «toda la verdad», delante de todos, y él la llama «Hija». En los evangelios no llama así a nadie más. No solo se va sana: la han escuchado y la han vuelto a tratar como a una más.",
            question: "¿Quién se paró a escucharte cuando tenía prisa?",
          },
        ],
      },
      {
        id: "parabolas", name: "Siete parábolas", about: "Historias cortas que dan que pensar: semillas, monedas, caminos y hermanos.",
        days: [
          {
            key: "parabolas/1", ref: "LUK 15:1-7", title: "La oveja",
            setting: "Jesús come con gente de mala fama, como los publicanos, que cobraban los impuestos. Algunas personas respetables lo critican. En vez de defenderse, les cuenta unas historias.",
            why: "Por qué una sola oveja importa tanto",
            meaning: "Tener cien ovejas y perder una parece poca cosa. Cualquier contable diría que es un uno por ciento. El pastor no hace esas cuentas: sale a buscarla «hasta que la halle». La oveja no ha hecho nada para volver. Seguramente ni sabía cómo. Tampoco hay riña cuando la encuentra: se la pone en los hombros, contento, y al llegar llama a los vecinos para celebrarlo. Jesús habla a dos grupos a la vez. A los que se sienten perdidos les dice que alguien los busca. A los que critican les pregunta, sin decirlo, por qué no se alegran. La historia no explica qué pensaron las otras noventa y nueve.",
            question: "¿Desde qué personaje has leído la historia?",
          },
          {
            key: "parabolas/2", ref: "LUK 15:8-10", title: "La moneda",
            setting: "Es la segunda de tres historias seguidas sobre algo que se pierde. Ahora la protagonista es una mujer, en su casa.",
            why: "Qué añade esta historia a la de la oveja",
            meaning: "Dura tres versículos y se ve como una película. Una mujer pierde una de sus diez monedas. No se resigna: «enciende el candil, y barre la casa, y busca con diligencia». Una moneda no puede volver sola ni pedir ayuda. Ni siquiera sabe que está perdida. Todo el trabajo lo hace quien la busca. Cuando la encuentra, reúne a sus amigas y vecinas, y quizá la fiesta costó casi lo que valía la moneda. Esa alegría exagerada es el centro de la historia. Llama la atención que Jesús, para hablar de cómo es Dios, use primero a un pastor y después a una mujer que barre. La imagen del pastor ya estaba en los salmos; la de la mujer que barre sorprende más.",
            question: "¿A quién llamas cuando tienes una alegría?",
          },
          {
            key: "parabolas/3", ref: "LUK 15:11-24", title: "El hijo que vuelve",
            setting: "Es la tercera historia, la más larga y la más conocida. Ya no se pierde un animal ni una moneda, sino un hijo.",
            why: "Qué hace el padre cuando ve volver a su hijo",
            meaning: "El hijo pequeño se lo gasta todo y termina cuidando cerdos, lo más bajo para un judío. Vuelve porque tiene hambre, y por el camino prepara unas palabras: que lo traten como a un trabajador más. No sabe si le abrirán la puerta. Pero su padre lo ve «como aun estuviese lejos», así que debía de mirar el camino a menudo. Y corre. Que un hombre mayor y respetado corriera en público, según muchos estudiosos, se veía poco digno. No lo deja terminar su discurso ni le pide cuentas. El texto no dice que lo que hizo no importe. Dice que, para el padre, tenerlo de vuelta importa más: «habíase perdido, y es hallado».",
            question: "¿Qué detalle del padre te llama la atención?",
          },
          {
            key: "parabolas/4", ref: "LUK 15:25-32", title: "El hermano mayor",
            setting: "La fiesta ha empezado y todos están contentos. Falta uno: el hijo que nunca se fue. Vuelve del campo y oye la música. Cuando el criado dice que su padre «ha muerto el becerro», quiere decir que lo ha matado para la fiesta.",
            why: "Por qué no quiere entrar en la fiesta",
            meaning: "Muchas personas se reconocen en él. Ha cumplido siempre, y nadie le ha dado las gracias con una fiesta. Al hablar con su padre no dice mi hermano, dice «este tu hijo». También cuenta su vida como si fuera la de un criado: tantos años sirviendo, nunca un premio. Él tampoco se sentía en casa, aunque no se hubiera marchado. El padre sale a buscarlo, igual que hizo con el otro. No le quita la razón ni lo compara. Le dice «tú siempre estás conmigo» y le devuelve la palabra que había evitado: «este tu hermano». Hay dos formas de estar lejos, y una es quedarse con rabia. La historia no cuenta qué decidió.",
            question: "¿Cómo crees que termina la historia?",
          },
          {
            key: "parabolas/5", ref: "LUK 10:25-37", title: "El samaritano",
            setting: "Un experto en la ley de Moisés pregunta a Jesús qué hay que hacer para tener la vida eterna. Se sabe la respuesta: amar a Dios y al prójimo. Pero quiere que le aclare quién es el prójimo.",
            why: "Qué pregunta cambia Jesús por otra",
            meaning: "El experto busca un límite: a quién tengo que ayudar y a quién no. Jesús le cuenta que un hombre está medio muerto en un camino peligroso. Pasan dos personas religiosas, lo ven y dan un rodeo. El tercero es un extranjero mal visto y hace seis cosas seguidas: se acerca, lo cura, lo venda, lo sube a su animal, lo cuida y paga el alojamiento. No pregunta quién es. Al final, Jesús da la vuelta a la pregunta. Ya no es quién es mi prójimo, sino quién se portó como prójimo. El experto acierta, aunque no llega a decir la palabra samaritano: «El que usó con él de misericordia».",
            question: "¿Quién te ha ayudado sin esperarlo?",
          },
          {
            key: "parabolas/6", ref: "MAT 13:31-33", title: "Mostaza y levadura",
            setting: "Jesús habla a menudo del reino de los cielos: el mundo cuando se haga lo que Dios quiere. La gente espera algo grande y rápido. Él pone dos ejemplos de cocina y de huerto.",
            why: "Por qué compara algo enorme con una semilla",
            meaning: "Muchos esperaban un cambio espectacular, con un ejército y un trono. Jesús habla de una semilla que casi no se ve y de un poco de levadura. Las dos trabajan en silencio. Si te sientas a mirar, no pasa nada; si vuelves al cabo de un tiempo, todo ha cambiado. La mujer usa «tres medidas de harina», una cantidad enorme: daba pan para más de cien personas. No está haciendo la cena, está preparando una fiesta. La idea es que lo importante puede empezar siendo ridículo de pequeño. Es un ánimo para quien cuida, enseña o ayuda y no ve resultados. No dice cuándo llegará, pero en la historia la semilla ya está sembrada.",
            question: "¿Qué cosa pequeña está creciendo cerca de ti?",
          },
          {
            key: "parabolas/7", ref: "MAT 13:1-9", title: "El sembrador",
            setting: "Se junta tanta gente en la orilla que Jesús se sube a una barca para hablar desde allí. Muchos de los que escuchan son campesinos.",
            why: "Por qué se pierde tanta semilla",
            meaning: "Un campesino lanza la semilla con la mano, y buena parte se echa a perder: se la comen los pájaros, se quema al sol, la ahogan las espinas. Quien ha trabajado la tierra sabe que eso ocurre. El sembrador también lo sabe, y siembra igual. La semilla es la misma en los cuatro casos. Cambia el suelo donde cae. Y cuando cae en buen sitio, da muchísimo: «cuál a ciento, cuál a sesenta, y cuál a treinta». Una cosecha de treinta por uno ya era excelente. Suele leerse como una pregunta sobre cómo escuchamos. También anima a quien siembra: que se pierda una parte no significa que el trabajo no valga la pena.",
            question: "¿Qué te ayuda a que una buena idea eche raíces?",
          },
        ],
      },
      {
        id: "pasion", name: "Los últimos días", about: "Una cena, un huerto, una cruz y una mañana junto a un sepulcro.",
        days: [
          {
            key: "pasion/1", ref: "JOH 13:1-15", title: "Lavar los pies",
            setting: "Es la última cena de Jesús con sus amigos, cerca de la Pascua. Él sabe que lo van a detener y que uno de los que están en la mesa lo va a entregar.",
            why: "Por qué se niega Pedro",
            meaning: "Se andaba con sandalias por caminos de polvo, y lavar los pies a los invitados era tarea del criado de menor rango. Jesús se levanta, se quita el manto, se ata una toalla y empieza. Pedro se escandaliza: «No me lavarás los pies jamás». A veces cuesta más dejarse cuidar que cuidar. Cuando entiende que es importante, se pasa al otro extremo y pide que le lave también la cabeza. Jesús lava a todos, y eso incluye a Judas. Después lo explica sin rodeos: si yo, que soy el maestro, he hecho esto, haced lo mismo «los unos a los otros». Sabe que le quedan unas horas, y elige hacer esto.",
            question: "¿Te cuesta más cuidar o dejar que te cuiden?",
          },
          {
            key: "pasion/2", ref: "MAR 14:32-42", title: "En el huerto",
            setting: "Después de la cena salen a un huerto de olivos, Getsemaní. Es de noche. Jesús se lleva a sus tres amigos más cercanos.",
            why: "Qué pide Jesús cuando tiene miedo",
            meaning: "Marcos no lo pinta sereno. Dice que «comenzó a atemorizarse, y a angustiarse», y él mismo lo reconoce ante sus amigos: «Está muy triste mi alma». Les pide una sola cosa, que se queden despiertos con él. Luego reza y dice lo que quiere de verdad: que aquello no pase. Llama a Dios «Abba», la palabra con la que se hablaba al padre en casa. Añade «no lo que yo quiero, sino lo que tú», pero solo después de haberlo pedido, y lo repite tres veces. Sus amigos se duermen las tres. No recibe ninguna respuesta que podamos leer. Se levanta y sigue adelante. Tener miedo, pedir compañía y desear otra salida aparecen aquí sin ninguna vergüenza.",
            question: "¿A quién le pedirías que se quedara contigo?",
          },
          {
            key: "pasion/3", ref: "LUK 23:33-46", title: "La cruz",
            setting: "Han detenido a Jesús y el gobernador romano lo ha condenado a muerte. La cruz era el castigo para esclavos y rebeldes, y se hacía en público para dar miedo.",
            why: "Qué dice Jesús mientras se burlan de él",
            meaning: "Tres veces le repiten lo mismo: si eres quien dices, sálvate. Lucas recoge tres frases de Jesús, y ninguna es para salvarse. La primera es por quienes lo están matando: «Padre, perdónalos, porque no saben lo que hacen». La segunda es para el hombre crucificado a su lado, que solo pide que se acuerde de él. Le contesta que ese mismo día estará con él «en el paraíso». La tercera es para Dios: «en tus manos encomiendo mi espíritu», palabras de un salmo. Para los cristianos es el centro de su fe, aunque lo han explicado de maneras distintas. El relato muestra a alguien que, hasta el final, sigue pendiente de los demás.",
            question: "¿Qué frase de esta escena se te queda?",
          },
          {
            key: "pasion/4", ref: "JOH 20:11-18", title: "La primera mañana",
            setting: "Es el domingo después de la crucifixión. María Magdalena ha ido al sepulcro cuando aún era de noche y lo ha encontrado abierto. Los demás se han ido a casa. Ella se queda.",
            why: "Cómo lo reconoce María",
            meaning: "María llora y lo que busca es un cuerpo. Ve a Jesús y no lo reconoce: cree que es el jardinero. No lo descubre por la cara ni por una explicación. Lo reconoce cuando él dice su nombre: «¡María!». Contesta «¡Rabboni!». Luego recibe un encargo: ir a contárselo a los demás. En este evangelio es la primera persona que da la noticia de la resurrección. En aquel tiempo el testimonio de una mujer solía valer menos ante un tribunal. Por eso muchos creyentes piensan que nadie habría inventado el relato así; otros estudiosos no lo ven como una prueba. Para los cristianos, esa mañana lo cambia todo. Para quien no cree, sigue siendo una escena sobre el duelo y sobre oír tu nombre.",
            question: "¿Qué voz reconocerías en cualquier parte?",
          },
        ],
      },
    ],
  },
  {
    id: "primeros", name: "Los primeros",
    about: "Pedro, Pablo y las primeras comunidades: cómo unos pocos empezaron algo enorme.",
    stages: [
      {
        id: "pedro", name: "Pedro", about: "Pescador impulsivo: promete mucho, falla y vuelve a empezar.",
        days: [
          {
            key: "pedro/1", ref: "LUK 5:1-11", title: "Las redes vacías",
            setting: "Volvemos atrás, a cuando todo empezaba. Pedro todavía se llama Simón y es pescador. Ha pasado la noche trabajando y no ha pescado nada.",
            why: "Por qué se asusta Pedro cuando todo sale bien",
            meaning: "Simón está cansado y lavando las redes. Jesús, que no es pescador, le dice que vuelva a intentarlo, y además de día, cuando peor se pesca. Él lo avisa, «habiendo trabajado toda la noche, nada hemos tomado», pero va. Las redes se llenan tanto que casi se hunden dos barcas. Cualquiera estaría contento. Simón se arrodilla y pide a Jesús que se aleje, porque no se siente digno. Es una reacción sincera: a veces lo bueno, si es muy grande, también asusta. La respuesta es «No temas». Jesús no busca a alguien perfecto. Lo encuentra en su trabajo, en un mal día, y le habla con palabras de su oficio: «pescarás hombres».",
            question: "¿Qué volviste a intentar cuando ya no tenías ganas?",
          },
          {
            key: "pedro/2", ref: "MAT 14:22-33", title: "Andar sobre el agua",
            setting: "Los discípulos cruzan el lago de noche mientras Jesús se queda rezando. El viento va en contra y llevan horas remando.",
            why: "Qué nos cuenta Pedro con su paseo",
            meaning: "Pedro es así: el primero en hablar y el primero en lanzarse. Ve a Jesús sobre el agua y pide ir hacia él. Suele recordarse que se hundió. Se recuerda menos que fue el único que salió de la barca. Los otros once no bajaron. Mientras mira hacia donde va, camina. Al fijarse en el viento «tuvo miedo» y empieza a hundirse. El viento estaba ahí desde el principio; lo que cambia es a qué presta atención. Entonces reza lo más corto que se puede rezar: «Señor, sálvame». La mano llega «luego», que en el español antiguo significa enseguida. No tiene que hacerlo bien para que lo agarren.",
            question: "¿En qué te fijas cuando algo te da miedo?",
          },
          {
            key: "pedro/3", ref: "MAT 16:13-19", title: "Un nombre nuevo",
            setting: "Jesús y los suyos están lejos de casa, cerca de una ciudad con un santuario del dios Pan y un templo dedicado al emperador. Es un buen sitio para una pregunta importante.",
            why: "Por qué Jesús hace dos preguntas y no una",
            meaning: "La primera es fácil: qué dice la gente. Contestan varios a la vez, porque repetir lo que opinan otros no compromete a nada. La segunda es personal: «Y vosotros, ¿quién decís que soy?». Ahora contesta solo Pedro, y Jesús le dice que ha acertado. También le da un nombre nuevo, que significa piedra. Tiene su gracia, porque Pedro es cualquier cosa menos firme. Unos versículos más adelante se equivoca tanto que Jesús le riñe con mucha dureza. El nombre dice más lo que llegará a ser que lo que ya es. La frase «sobre esta piedra edificaré mi iglesia» se ha discutido mucho entre las iglesias. La pregunta, en cambio, sigue valiendo para cualquiera que abra el libro, crea o no.",
            question: "¿Qué apodo o nombre te han dado con cariño?",
          },
          {
            key: "pedro/4", ref: "LUK 22:54-62", title: "El canto del gallo",
            setting: "Es la noche en que detienen a Jesús. Unas horas antes, Pedro había prometido que iría con él hasta la cárcel y hasta la muerte.",
            why: "Cómo llega alguien a negar a un amigo",
            meaning: "Pedro no huye del todo: sigue a Jesús «de lejos». Quiere estar cerca, pero sin que se note. Se sienta junto al fuego, entre los que han ido a detenerlo. No lo interroga un soldado, sino una criada. Contesta lo primero que se le ocurre: «no le conozco». Después de la primera mentira, las otras dos salen casi solas. Entonces canta el gallo, y Jesús se vuelve y mira a Pedro. Lucas no dice qué había en esa mirada, y no hace falta que sea un reproche. Pedro sale y «lloró amargamente». Los primeros cristianos podían haber ocultado esta historia sobre su líder. La contaron en los cuatro evangelios.",
            question: "¿Qué crees que vio Pedro en aquella mirada?",
          },
          {
            key: "pedro/5", ref: "JOH 21:15-19", title: "Junto a las brasas",
            setting: "Jesús ha resucitado y Pedro ha vuelto a pescar. Por la mañana encuentra a Jesús en la orilla, con pan y pescado al fuego. Desayunan juntos.",
            why: "Cómo se arregla lo que se rompió aquella noche",
            meaning: "Jesús no saca el tema de golpe. Primero da de comer. Luego hace tres veces la misma pregunta: «¿me amas?». Tres veces lo había negado Pedro, así que no hace falta explicar más. Antes, Pedro habría dicho que quería a Jesús más que nadie. Ahora ya no se compara y contesta con humildad: «tú sabes que te amo». Cada vez recibe un encargo, cuidar de otros. Jesús no hace como si nada hubiera pasado, pero vuelve a confiar en él. También le avisa, con palabras veladas, de que esto le costará la vida. Y acaba con «Sígueme», la misma invitación del principio, junto al mismo lago.",
            question: "¿Quién volvió a confiar en ti después de un fallo?",
          },
        ],
      },
      {
        id: "hechos", name: "Hechos", about: "Un viento, muchas lenguas y un enemigo que cambia de bando.",
        days: [
          {
            key: "hechos/1", ref: "ACT 2:1-13", title: "Todos entienden",
            setting: "Han pasado cincuenta días desde la Pascua. Los amigos de Jesús están reunidos en Jerusalén, y la ciudad está llena de peregrinos de muchos países.",
            why: "Qué tiene de especial que cada uno oiga su idioma",
            meaning: "Lucas busca comparaciones, porque no encuentra la palabra exacta: algo «como de un viento», unas lenguas «como de fuego». Lo que sí describe con detalle es el efecto. Personas de unos quince lugares distintos se paran asombradas, porque cada una oye hablar en su lengua de casa, «en que somos nacidos». Muchos recuerdan aquí la torre de Babel. Allí la gente dejó de entenderse. Aquí siguen siendo distintos, nadie tiene que renunciar a su idioma, y se entienden. Algunos se burlan y dicen que han bebido. Ese día, que los cristianos llaman Pentecostés, suele considerarse el comienzo de la Iglesia. Empieza con un grupo pequeño reunido en una casa, y acaba rodeado de gente.",
            question: "¿Quién habla tu idioma de verdad?",
          },
          {
            key: "hechos/2", ref: "ACT 9:1-19", title: "Pablo se cae del todo",
            setting: "Saulo, más conocido como Pablo, persigue a los seguidores de Jesús y los mete en la cárcel. Está convencido de que hace lo correcto. Ahora viaja a Damasco a por más.",
            why: "Quién es el otro valiente de esta historia",
            meaning: "Todos recuerdan la luz y la voz: «Saulo, Saulo, ¿por qué me persigues?». El hombre que lo tenía todo claro se queda ciego y lo tienen que llevar «por la mano». Pasa tres días sin comer. Pero falta otra persona. Ananías vive en Damasco y es de los que Saulo venía a detener. Le piden que vaya a curarlo, y él contesta con sensatez que ha oído hablar de ese hombre. Aun así, va. Entra, le pone las manos encima y lo llama «Saulo hermano». Así saluda al hombre que venía a encarcelarlo. El texto no habla de ningún caballo; lo pusieron los pintores. Pablo acabará escribiendo una buena parte del Nuevo Testamento.",
            question: "¿Quién te sorprendió para bien cuando no lo esperabas?",
          },
        ],
      },
      {
        id: "cartas", name: "Cartas y final", about: "Una página sobre el amor y una de las últimas escenas de la Biblia.",
        days: [
          {
            key: "cartas/1", ref: "1CO 13:1-13", title: "Lo que queda",
            setting: "Pablo escribe a los cristianos de Corinto, una ciudad de puerto. Son un grupo con talento y muy dividido: compiten por ver quién es más importante.",
            why: "Qué entiende Pablo por amor",
            meaning: "Donde pone «caridad», hoy diríamos amor. Pablo empieza por lo que más admiraban en Corinto: hablar de forma extraordinaria, saber mucho, tener una gran fe, darlo todo. Sin amor, dice, eso es ruido, «metal que resuena». Luego explica qué es, y casi no habla de sentimientos. Usa verbos: el amor tiene paciencia, no presume, «no busca lo suyo», no lleva la cuenta de lo malo. Ellos hacían lo contrario. En una boda suena más cómodo de lo que es. Y «todo lo soporta» no pide a nadie que aguante malos tratos: Pablo escribe a un grupo que compite, no a quien está sufriendo abusos. Ahora lo vemos todo a medias, reconoce, como en un espejo borroso. Muchas cosas se acabarán, y el amor no.",
            question: "¿Qué gesto de amor sin palabras recuerdas?",
          },
          {
            key: "cartas/2", ref: "REV 21:1-5", title: "Todo nuevo",
            setting: "Estamos casi en la última página de la Biblia. El Apocalipsis está escrito para comunidades que lo pasan mal, con visiones y símbolos. Después de muchas escenas de lucha llega esta.",
            why: "Cómo termina la historia que empezó en un huerto",
            meaning: "La Biblia empezaba con una tierra vacía y acaba con una ciudad llena de gente. Hay un detalle importante: en esta escena nadie sube al cielo, es la ciudad la que baja, y Dios viene a vivir «con los hombres». En el huerto del principio, el hombre y la mujer se escondieron de Dios. Aquí ya nadie se esconde. El gesto central es pequeño y cercano: «limpiará Dios toda lágrima de los ojos de ellos». El mar desaparece, y suele entenderse que es porque entonces era imagen del caos y del peligro. Termina en presente: «yo hago nuevas todas las cosas». Muchas personas han leído estas líneas en un entierro. Hablan de lo que se espera y también de lo que ya se puede cuidar.",
            question: "¿Qué te llevas de este viaje?",
          },
        ],
      },
    ],
  },
];

/** Días que ya no están en el viaje. Se siguen guardando: lo leído cuenta en el día que los sustituye. */
const RETIRED = ["hijo/1", "salmo8/1", "lirios/1"];

/** Hasta qué número llega cada clave: el servidor no anota días que no existen. */
export const STORY_PARTS: Record<string, number> = {};
for (const key of [...JOURNEY.flatMap((p) => p.stages).flatMap((s) => s.days).map((d) => d.key), ...RETIRED]) {
  const [id, n] = key.split("/");
  STORY_PARTS[id] = Math.max(STORY_PARTS[id] ?? 0, Number(n));
}

/** Etapas que se pueden pedir para hacerlas antes. */
export const STAGE_IDS = JOURNEY.flatMap((p) => p.stages).map((s) => s.id);
