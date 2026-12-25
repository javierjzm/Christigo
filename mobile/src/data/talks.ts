// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/**
 * Lo que se puede preguntar en cada paso, con respuesta escrita por Christigo. Funciona sin IA, sin cuenta
 * y sin conexión. La clave es la del paso: "jonas/1". Las respuestas explican el texto y dicen cuándo no
 * hay acuerdo; no hablan en nombre de Dios ni sacan conclusiones sobre quien lee.
 */
export type TalkLine = { q: string; a: string };
const t = (...lines: [q: string, a: string][]): TalkLine[] => lines.map(([q, a]) => ({ q, a }));

const LILIES = t(
  ["¿Dice que no haga planes?", "No habla de planes, habla de angustia. «Congojarse» traduce un verbo griego que significa preocuparse mucho. Los pájaros del texto no siembran ni guardan, y aun así comen. La idea es no vivir hoy el peso de todos los días."],
  ["¿Por qué habla de lirios?", "Jesús habla al aire libre, a gente que trabaja el campo o hila la lana. Señala lo que tienen delante. Las flores duran poco y aun así son hermosas, más que la ropa de Salomón, que era el ejemplo de lujo."],
);
const PRODIGAL = t(
  ["¿Por qué pide la herencia antes?", "El relato no da el motivo. Pedirla en vida del padre podía sonar a que ya no lo necesitaba. Aun así, el padre reparte los bienes y le deja marchar."],
  ["¿Qué significan el anillo y la ropa?", "El hijo pensaba pedir trabajo como jornalero. La ropa, el anillo y el calzado son señales de que vuelve como hijo. El padre contesta con gestos antes de que él termine la disculpa."],
);
const PSALM8 = t(
  ["¿Quién habla en este salmo?", "El título lo relaciona con David. Quien reza mira de noche el cielo y se siente pequeño. El salmo empieza y termina con la misma frase, y en medio coloca esa pregunta sobre qué es el ser humano."],
  ["¿Qué quiere decir «poco menor que los ángeles»?", "El hebreo usa una palabra que puede significar Dios o seres celestiales, y las traducciones no coinciden. En los dos casos la idea es la misma: alguien pequeño frente al cielo recibe un lugar de honor."],
);

export const TALKS: Record<string, TalkLine[]> = {
  "calma/1": t(
    ["¿Por qué estaba preso Pablo?", "La carta habla de sus prisiones por anunciar el evangelio, pero no cuenta el proceso. Tampoco dice desde qué ciudad escribe: se ha propuesto Roma, Éfeso y Cesarea."],
    ["¿Qué es «la paz de Dios, que sobrepuja todo entendimiento»?", "Pablo habla de una paz que no depende de tener todas las explicaciones. Dice que «guardará» el corazón, con un verbo que se usaba para los soldados que vigilan una ciudad."],
  ),
  "calma/2": t(
    ["¿Qué quiere decir «basta al día su afán»?", "Que cada día trae ya su propia carga. La frase no niega que mañana pueda ser difícil. Propone no llevar hoy también ese peso."],
    ["¿A quién se lo decía?", "A una multitud en la que mucha gente vivía al día. Justo antes habla de comida, bebida y ropa, que eran preocupaciones muy reales y no caprichos."],
  ),
  "calma/3": t(
    ["¿Qué es el «valle de sombra de muerte»?", "Un barranco oscuro por donde pasaba el rebaño. La expresión hebrea también puede traducirse como «valle de tinieblas». El salmo no dice que se evite: dice que se cruza en compañía."],
    ["¿Para qué servían la vara y el cayado?", "La vara defendía al rebaño de los animales y el cayado lo guiaba. Por eso infunden aliento: uno protege y el otro marca el camino."],
  ),
  "paciencia/1": t(
    ["¿Está mal enfadarse?", "Santiago no dice que nunca haya enfado: dice que sea tardío. Avisa de que la ira no produce lo que Dios considera justo."],
    ["¿Quién era Santiago?", "La tradición lo identifica con el Santiago al que Pablo llama «el hermano del Señor», figura importante en Jerusalén. La Iglesia católica entiende ahí «hermano» como pariente; muchos protestantes, en sentido literal. Parte de los estudiosos cree que la carta la escribió otra persona en su nombre."],
  ),
  "paciencia/2": t(
    ["¿Qué significa «sufridos en la tribulación»?", "«Sufridos» es aquí tener firmeza en los malos tiempos. No es buscar el dolor ni aguantar a quien nos hace daño. En español actual diríamos constantes o pacientes en los momentos difíciles."],
    ["¿Habla de una persona sola?", "Habla en plural. Está en una lista sobre cómo vivir juntos: compartir, recibir en casa, alegrarse y llorar con los demás. La paciencia aparece como algo que se sostiene en grupo."],
  ),
  "paciencia/3": t(
    ["¿Qué es una «blanda respuesta»?", "Una contestación suave. No es callarse ni dar la razón: el proverbio se fija en el tono, que puede bajar una discusión o encenderla."],
    ["¿Funciona siempre?", "Los proverbios describen lo que suele pasar, no una ley sin excepciones. El propio libro recoge casos en los que hablar con cierta persona no sirve de nada."],
  ),
  "gratitud/1": t(
    ["¿Hay que estar siempre alegre?", "Las frases son muy cortas y suenan absolutas. La misma carta habla de pérdidas y de gente que está triste, así que no pide fingir. Muchos lo leen como una dirección, no como un estado de ánimo continuo."],
    ["¿Qué es «Orad sin cesar»?", "No puede ser rezar en voz alta todo el día: Pablo trabajaba con sus manos. Suele entenderse como volver a ello a menudo. En el cristianismo oriental inspiró la costumbre de repetir una oración breve."],
  ),
  "gratitud/2": t(
    ["¿Por qué se habla a sí mismo?", "«Bendice, alma mía» es una forma de darse ánimo. En hebreo, «alma» es la persona entera, no solo una parte interior. Quien reza se recuerda algo que podría olvidar."],
    ["¿Qué son «sus beneficios»?", "El salmo los enumera después: perdón, curación, rescate, justicia. La lista mezcla lo personal con lo que vivió todo un pueblo."],
  ),
  "gratitud/3": t(
    ["¿De qué día habla?", "El salmo celebra que alguien ha salido con vida de un gran peligro. «Este día» es el de esa celebración. Hoy mucha gente lo usa para cualquier mañana."],
    ["¿Dónde se cantaba?", "El texto habla de puertas, altar y procesión, así que parece pensado para el templo. En la tradición judía forma parte de los salmos que se cantan en las grandes fiestas."],
  ),
  "perdon/1": PRODIGAL,
  "perdon/2": t(
    ["¿Perdonar es hacer como si nada?", "La carta no lo dice. Unas líneas antes pide hablar con verdad y admite que haya enfado. Pide que ese enfado no se quede a vivir ni se convierta en daño."],
    ["¿Con quién habla?", "Con una comunidad donde convivían personas de origen judío y de otros pueblos. Tratarse con bondad era una cuestión diaria y no siempre fácil."],
  ),
  "perdon/3": t(
    ["¿Son setenta y siete o cuatrocientas noventa?", "El griego admite las dos lecturas y por eso cambian las traducciones. En ninguna se trata de llevar la cuenta: la respuesta va contra la idea de poner un límite."],
    ["¿Hay que aguantar cualquier cosa?", "El texto habla de perdonar, no de seguir expuesto a un daño. Si hay malos tratos, lo primero es ponerse a salvo y pedir ayuda. En España, el 016 atiende a cualquier hora a mujeres que sufren violencia y a quienes las rodean."],
  ),
  "esperanza/1": t(
    ["¿A quién escribe Pablo?", "A cristianos de Roma que en su mayoría no conocía. Entre ellos había diferencias sobre comidas y fiestas. Esta bendición cierra la parte en la que les pide que se acojan unos a otros."],
    ["¿Es lo mismo esperanza que optimismo?", "En la carta no. El optimismo calcula que saldrá bien. Pablo apoya la esperanza en alguien, y en el capítulo 8 la nombra junto a la espera y a los gemidos."],
  ),
  "esperanza/2": t(
    ["¿Es una promesa para cada persona?", "La carta se dirige a los deportados en Babilonia y habla de setenta años de espera. Mucha gente la lee también como consuelo personal. Conviene saber que nació para un pueblo entero y a largo plazo."],
    ["¿Qué tenían que hacer mientras?", "Unos versículos antes les pide construir casas, plantar huertos y buscar el bien de la ciudad donde estaban. Esperar no significaba quedarse quietos."],
  ),
  "esperanza/3": t(
    ["¿De qué trata Lamentaciones?", "Son cinco poemas que lloran la destrucción de Jerusalén por Babilonia. Estas líneas de confianza están casi en el centro, rodeadas de quejas que el libro no borra."],
    ["¿Qué es «nuevas son cada mañana»?", "Habla de la misericordia de Dios. La imagen es la de algo que no se guarda de un día para otro: llega de nuevo cuando amanece."],
  ),
  "familia/1": t(
    ["¿Por qué no se vuelve Rut a su casa?", "El texto no explica sus motivos: solo recoge sus palabras. Noemí le había dado permiso para irse, y Orfa, la otra nuera, lo hace sin que nadie se lo reproche."],
    ["¿Se leen estas frases en bodas?", "Sí, a menudo. En el relato, sin embargo, una mujer viuda se las dice a su suegra. Es una promesa de compañía entre dos personas que lo han perdido casi todo."],
  ),
  "familia/2": t(
    ["¿Por qué dice «caridad»?", "Traduce el griego agápē. Las biblias más recientes ponen «amor». En 1909, «caridad» abarcaba más que dar limosna: era querer el bien de alguien."],
    ["¿«Todo lo sufre» es aguantar maltrato?", "No se usa bien si se lee así. El mismo texto dice que el amor no hace nada indebido y se alegra de la verdad. Pablo escribe a una comunidad que competía entre sí, no a quien sufre violencia."],
  ),
  "familia/3": t(
    ["¿Quiénes son «los hermanos»?", "Suele pensarse que el salmo se cantaba al peregrinar a Jerusalén, cuando se juntaban familias y pueblos distintos. Puede hablar de parientes o de toda la gente reunida."],
    ["¿Dice que sea lo normal?", "Más bien lo celebra porque no se da por hecho. En la propia Biblia hay muchos hermanos que no se llevan: Caín y Abel, Jacob y Esaú, José y los suyos."],
  ),
  "consuelo/1": t(
    ["¿Qué son «los quebrantados de corazón»?", "En hebreo es, literalmente, quien tiene el corazón roto. El corazón era también el lugar de pensar y decidir, así que habla de alguien deshecho por dentro, no solo triste."],
    ["¿Dice que se pasará pronto?", "No pone plazos. Habla de cercanía. El versículo siguiente dice que son muchos los males del justo, y añade que Dios lo librará de todos. No dice cuándo ni cómo."],
  ),
  "consuelo/2": t(
    ["¿Llorar es algo bueno?", "La frase no alaba el dolor. Dice que quienes lloran recibirán consuelo. En el mundo de entonces lo normal era llamar dichosa a la gente a la que todo le iba bien."],
    ["¿Qué significa «bienaventurados»?", "Dichosos, felices. Así empiezan varias frases seguidas de Jesús, y por eso se conocen como las bienaventuranzas."],
  ),
  "consuelo/3": t(
    ["¿Qué le había pasado a Pablo?", "Un poco después habla de una tribulación en Asia tan fuerte que perdió la esperanza de vivir. No da detalles, y no se sabe con seguridad qué fue."],
    ["¿Hay que sufrir para poder consolar?", "El texto no lo exige. Dice que el consuelo recibido se puede compartir. Es una cadena: alguien me acompañó y ahora yo acompaño."],
  ),
  "decisiones/1": t(
    ["¿Qué es aquí la sabiduría?", "En la tradición bíblica no es saber muchas cosas. Es saber vivir: elegir bien en lo concreto. Más adelante, la carta la describe como pacífica, amable y sin fingimiento."],
    ["¿Y si pido y no veo nada claro?", "El versículo siguiente pide hacerlo con fe y sin dudar, pero la carta no explica cómo llega esa sabiduría. Otros textos la relacionan con el consejo de varias personas, con el tiempo y con la experiencia."],
  ),
  "decisiones/2": t(
    ["¿Dice que no piense?", "Dice que no te apoyes solo en tu prudencia. El mismo libro insiste en aprender, escuchar y pedir consejo, así que no va contra pensar."],
    ["¿Qué es «enderezará tus veredas»?", "Allanar un camino. En Proverbios la vida se describe como un sendero, y uno recto es uno por el que se avanza sin tropezar."],
  ),
  "decisiones/3": t(
    ["¿Qué es «tu palabra» aquí?", "El salmo 119 entero habla de la enseñanza de Dios, la Torá. Es el salmo más largo y va recorriendo el alfabeto hebreo letra a letra."],
    ["¿Por qué una lámpara a los pies?", "Las lámparas de aceite daban poca luz. Servían para ver dónde se pisaba, no para iluminar todo el camino. La imagen encaja con decidir solo el paso siguiente."],
  ),

  "creacion/1": t(
    ["¿Son días de veinticuatro horas?", "No hay acuerdo. Algunas personas lo entienden así. Otras leen los días como etapas largas o como la forma de ordenar el poema. En el texto hay mañana y tarde antes de que exista el sol."],
    ["¿Contradice a la ciencia?", "Depende de cómo se lea. Muchas iglesias dicen que el relato habla del sentido del mundo y la ciencia, de cómo se formó. Hay grupos cristianos que sí lo toman como una descripción literal."],
  ),
  "creacion/2": t(
    ["¿Era una manzana?", "El texto solo dice «fruto». La manzana viene de los cuadros y quizá de un juego de palabras en latín, donde «malum» significa manzana y también mal."],
    ["¿La serpiente es el diablo?", "Aquí solo se dice que es un animal astuto. Más tarde, la tradición judía y la cristiana la relacionaron con el diablo, y el Apocalipsis une las dos imágenes."],
  ),
  "noe/1": t(
    ["¿Hubo un diluvio de verdad?", "No hay pruebas de una inundación de todo el planeta. Los pueblos de Mesopotamia contaban historias muy parecidas, como la de Gilgamesh, y puede que recuerden grandes crecidas de los ríos."],
    ["¿Por qué manda Dios algo así?", "El relato dice que la tierra estaba llena de violencia. Es una pregunta que incomoda a muchos lectores, también creyentes. El propio texto acaba con Dios decidiendo que no volverá a hacerlo."],
  ),
  "noe/2": t(
    ["¿Qué es un pacto en la Biblia?", "Un compromiso serio entre dos partes, a menudo con una señal que lo recuerda. Este es el primero que se explica con detalle. Después vendrán otros, con Abraham y con todo el pueblo."],
    ["¿Por qué incluye a los animales?", "El texto lo repite varias veces: el pacto es con «toda alma viviente». Hay quien ve ahí una razón para cuidar de la naturaleza y no pensar solo en las personas."],
  ),
  "abraham/1": t(
    ["¿Por qué es tan importante Abraham?", "Judíos, cristianos y musulmanes lo consideran padre de su fe. Por eso a veces se habla de las religiones de Abraham. Los tres recuerdan su confianza."],
    ["¿Existió Abraham?", "No se ha encontrado ninguna prueba fuera de la Biblia. Unos estudiosos piensan que el relato guarda recuerdos muy antiguos, y otros, que se escribió mucho después para explicar el origen del pueblo."],
  ),
  "abraham/2": t(
    ["¿Quiénes eran los tres visitantes?", "El texto pasa de tres hombres a hablar de Jehová, sin aclararlo. Muchos entienden que es Dios con dos ángeles. La tradición judía habla de tres ángeles, y algunos cristianos vieron una imagen de la Trinidad."],
    ["¿Por qué tanta comida?", "La hospitalidad era casi sagrada, porque viajar solo por tierras secas era peligroso. Abraham ofrece un bocado y sirve pan, carne, leche y cuajada (la «manteca» del pasaje). Ofrecer poco y dar mucho era señal de buena educación."],
  ),
  "jacob/1": t(
    ["¿Era una escalera de mano?", "La palabra hebrea solo sale aquí y no se sabe bien qué describe. Puede ser una escalinata, como la de las torres de los templos de Mesopotamia, por donde se pensaba que bajaban los dioses."],
    ["¿Por qué echa aceite en la piedra?", "Era una forma de señalar que aquel sitio era especial. «Por título» quiere decir puesta en pie, como señal. La piedra de la almohada se convierte en un recuerdo para quien pase después."],
  ),
  "jacob/2": t(
    ["¿Qué le había hecho a Esaú?", "Primero le cambió sus derechos de hijo mayor por un plato de comida. Después se hizo pasar por él ante su padre, que era ciego, para recibir la bendición."],
    ["¿Por qué se inclina siete veces?", "Así se saludaba a un rey, según cartas antiguas de la zona. Jacob, que se había quedado con el primer puesto, trata ahora a su hermano como a alguien superior."],
  ),
  "moises/1": t(
    ["¿Qué significa el nombre de Moisés?", "El relato lo une a un verbo hebreo que significa sacar. También se parece a una palabra egipcia que quiere decir hijo y que aparece en nombres de faraones, como Tutmosis."],
    ["¿Por qué el faraón mata a los niños?", "Teme que los israelitas sean muchos y se unan a sus enemigos. Antes lo había intentado con dos parteras, Sifra y Fúa, que lo desobedecieron. De ellas sí se dice el nombre; del faraón, no."],
  ),
  "moises/2": t(
    ["¿Por qué se quita los zapatos?", "Era una señal de respeto ante un lugar santo, y todavía se hace en algunas religiones. El sitio es el Horeb, que el pasaje llama «monte de Dios», pero Moisés solo había ido allí con las ovejas."],
    ["¿De dónde sale el nombre Jehová?", "En hebreo se escribía con cuatro consonantes, sin vocales, y por respeto se dejó de pronunciar. «Jehová» es una lectura posterior. Muchos estudiosos creen que sonaba como «Yahvé»."],
  ),
  "moises/3": t(
    ["¿Qué mar cruzaron?", "No se sabe. El nombre hebreo puede significar mar de los juncos, y se han propuesto lagos y zonas pantanosas del norte de Egipto, además del mar Rojo."],
    ["¿Dice algo la historia de Egipto?", "No hay ningún documento egipcio que cuente esta salida. Unos creen que detrás hay un grupo pequeño que escapó, y otros, que el relato se formó mucho más tarde."],
  ),
  "desierto/1": t(
    ["¿Qué era el maná?", "El texto lo describe como algo menudo y redondo. Se ha pensado en unas gotas dulces que dejan ciertos insectos en un arbusto del Sinaí, el tamarisco, y que caen al suelo. Otros prefieren dejarlo como un milagro."],
    ["¿Qué es un gomer?", "Una medida de algo más de dos litros. Era la ración de una persona para un día, igual para todos."],
  ),
  "desierto/2": t(
    ["¿Por qué los cuentan de forma distinta?", "El texto no los numera. Católicos y luteranos juntan los dos primeros y separan los últimos. Judíos, ortodoxos y otras iglesias protestantes los reparten de otra manera. El contenido es el mismo."],
    ["¿Castiga a los hijos por los padres?", "Lo dice con dureza y lo contrasta con una misericordia muchísimo mayor. Otros textos de la Biblia, como Ezequiel 18, afirman que cada persona responde solo de lo suyo."],
  ),
  "desierto/3": t(
    ["¿Por qué un becerro?", "El toro representaba la fuerza en Egipto y en Canaán. Puede que quisieran una imagen de otro dios, o una imagen visible del suyo. Aarón habla de una fiesta «a Jehová», y por eso se discute."],
    ["¿Dios puede cambiar de idea?", "Aquí se dice que sí, como respuesta a Moisés. Otros pasajes dicen que Dios no se arrepiente como las personas. Unos lo leen como una forma humana de hablar y otros, como una relación de verdad."],
  ),
  "jerico/1": t(
    ["¿Hace bien Rahab en mentir?", "El relato no lo juzga. La mentira salva dos vidas. Se ha debatido durante siglos: hay quien la disculpa por el peligro y quien alaba solo su valentía."],
    ["¿Qué fue de ella?", "Se quedó a vivir con los israelitas, junto con su familia. Mateo nombra a una Rahab en la lista de antepasados de Jesús, y la mayoría piensa que es la misma."],
  ),
  "jerico/2": t(
    ["¿Qué significa «anatema»?", "Algo reservado por completo a Dios, que nadie podía quedarse. En la guerra significaba destruirlo todo. Era una costumbre que también tenían pueblos vecinos."],
    ["¿Hay restos de esa muralla?", "Jericó tuvo murallas muy antiguas, y algunas se derrumbaron. La mayoría de los arqueólogos cree que en la época de Josué había allí muy poca gente. Otros discuten esas fechas."],
  ),
  "david/1": t(
    ["¿Qué es ungir?", "Echar aceite en la cabeza para señalar que alguien recibe una misión, sobre todo un rey. De ahí viene la palabra Mesías, que significa ungido. En griego se dice Cristo."],
    ["¿Por qué tenía miedo Samuel?", "Porque ya había un rey. Nombrar a otro en secreto era traición, y Saúl podía matarlo por ello. Por eso el viaje se presenta como un sacrificio."],
  ),
  "david/2": t(
    ["¿Cuánto medía Goliat?", "Los manuscritos no coinciden. Unos dan casi tres metros, y otros más antiguos, unos dos metros. En los dos casos era altísimo para la época."],
    ["¿Ocurrió así?", "Es difícil saberlo. Otro pasaje, en el segundo libro de Samuel, dice que a Goliat lo mató un soldado llamado Elhanán. Se han propuesto varias explicaciones, sin acuerdo."],
  ),
  "david/3": t(
    ["¿Qué hacía Saúl en la cueva?", "«Cubrir sus pies» es una forma educada de decir que entró a hacer sus necesidades. El rey, con tres mil hombres a sus órdenes, queda en la situación más indefensa. El relato tiene su humor."],
    ["¿Qué significa «el ungido de Jehová»?", "El rey, elegido y señalado con aceite. David cree que no le toca a él quitarlo, aunque sabe que será el siguiente. Prefiere esperar."],
  ),
  "david/4": t(
    ["¿Qué fue de Betsabé?", "David la mandó llamar y ella no podía negarse fácilmente a un rey. El texto no cuenta cómo lo vivió; solo dice que después lloró a su marido. Más adelante será la madre de Salomón y tendrá mucho peso en la corte."],
    ["¿Por qué se castiga a otros por lo que hizo él?", "Es una de las cosas más difíciles del relato. En aquella época la familia se veía como una unidad. Otros textos de la Biblia rechazan que alguien pague por la culpa de otro."],
  ),
  "elias/1": t(
    ["¿Dónde estaba Sarepta?", "En la costa del actual Líbano, fuera de Israel. Era la tierra de la reina Jezabel, que perseguía a Elías. Jesús recuerda este detalle cuando habla en Nazaret."],
    ["¿No es injusto pedirle su último pan?", "A mucha gente se lo parece. El relato lo presenta como un acto de confianza con una promesa delante. No es una norma para pedir a quien no tiene."],
  ),
  "elias/2": t(
    ["¿Qué es un «silbo apacible»?", "El hebreo es difícil: puede traducirse como una brisa suave, un susurro o el sonido de un silencio fino. Contrasta con el viento, el terremoto y el fuego de antes."],
    ["¿Tenía depresión?", "No se puede saber de alguien de hace casi tres mil años. El texto describe cansancio, soledad y deseo de morir. Si eso te pasa a ti, busca ayuda hoy mismo: alguien cercano, un médico o, en España, el 024, gratuito y a cualquier hora. Si hay peligro inmediato, el 112."],
  ),
  "ester/1": t(
    ["¿Por qué querían matar a los judíos?", "Mardoqueo no se inclinaba ante Amán, y este, ofendido, decidió vengarse de todo su pueblo. Ofreció al rey mucha plata a cambio de la orden."],
    ["¿Por qué no se nombra a Dios?", "No se sabe. Unos creen que se evita a propósito, para que cada cual lo descubra detrás de las casualidades. La versión griega del libro añade oraciones que sí lo nombran."],
  ),
  "ester/2": t(
    ["¿Es una historia real?", "Conoce bien las costumbres de la corte persa, pero no hay otras fuentes que nombren a Ester como reina. Muchos estudiosos lo leen como una novela histórica. Otros defienden que recoge hechos."],
    ["¿Se salvaron los judíos?", "Sí. La primera orden no se podía anular, así que se dio otra que les permitía defenderse. El final del libro cuenta una lucha con muchos muertos, y esa parte también incomoda a muchos lectores."],
  ),
  "eclesiastes/1": t(
    ["¿Quién escribió Eclesiastés?", "El libro se presenta como obra de un hijo de David, y la tradición pensó en Salomón. Por su lenguaje, la mayoría de los estudiosos cree que se escribió siglos después."],
    ["¿Por qué habla de «tiempo de aborrecer»?", "Describe lo que ocurre en la vida, no lo que recomienda. El poema pone lo bueno y lo malo en la misma lista para decir que nadie controla del todo su tiempo."],
  ),
  "eclesiastes/2": t(
    ["¿Qué es el «cordón de tres dobleces»?", "Una cuerda hecha con tres hilos trenzados, más resistente que uno solo. Hablaba de dos y acaba en tres: mejor aún con más compañía. En las bodas cristianas, el tercero suele ser Dios."],
    ["¿Dice que haya que casarse?", "No. Habla de trabajar, viajar y defenderse en compañía. Sirve para cualquier relación en la que las dos personas se ayudan."],
  ),
  "job/1": t(
    ["¿Quién es el acusador?", "En hebreo es «el satán», con artículo: un cargo, algo así como un fiscal en la corte de Dios. La figura del diablo, tal como la conocemos, se formó más tarde."],
    ["¿Existió Job?", "Unos lo toman como un personaje real. Muchos otros creen que es un relato para pensar sobre el sufrimiento, escrito casi todo en verso. El propio Talmud recoge las dos opiniones."],
  ),
  "job/2": t(
    ["¿Se enfada Dios con Job?", "El tono es fuerte y le recuerda que no lo sabe todo. Pero al final dice que Job ha hablado bien, y no sus amigos, que defendían a Dios culpando a Job."],
    ["¿Explica el libro por qué se sufre?", "No. Descarta una explicación, la de que siempre sea un castigo, y no pone otra en su lugar. Para unos es honesto, y para otros, frustrante."],
  ),
  "nacimiento/1": t(
    ["¿Nació el 25 de diciembre?", "La Biblia no da la fecha. Ese día se fijó en Roma en el siglo cuarto. Se ha relacionado con las fiestas del solsticio de invierno y también con cálculos cristianos anteriores."],
    ["¿Por qué no había sitio?", "La palabra traducida por «mesón» puede significar también la habitación de invitados de una casa. En ese caso, estarían en la parte de abajo, donde se guardaban los animales."],
  ),
  "nacimiento/2": t(
    ["¿Cuántos eran los magos?", "No lo dice. Se pensó en tres por los tres regalos, y los nombres de Melchor, Gaspar y Baltasar aparecen siglos después. En algunas iglesias de Oriente hablan de doce."],
    ["¿Qué era la estrella?", "Se han propuesto un cometa, una explosión estelar o una unión de planetas. El relato dice que se mueve y se para sobre una casa, así que muchos la entienden como una señal y no como un astro normal."],
  ),
  "milagros/1": t(
    ["¿Hay tormentas así en ese lago?", "Sí. El lago de Galilea está muy por debajo del nivel del mar y rodeado de montes. El viento baja de golpe y levanta olas en poco tiempo."],
    ["¿Les riñe por tener miedo?", "Les pregunta, y puede sonar a riña. Lo hace después de calmar el mar, no antes. Primero los pone a salvo y luego hablan."],
  ),
  "milagros/2": t(
    ["¿Por qué era impura?", "La ley de entonces consideraba impura a una mujer mientras sangraba. No era un pecado, pero limitaba el contacto y la entrada al templo. A ella le duraba ya doce años. El texto la llama «azote», pero ahí quiere decir enfermedad, no castigo."],
    ["¿Dice que quien no se cura no tiene fe?", "No. Habla de esta mujer. La Biblia habla también de personas con fe que enfermaban a menudo, como Timoteo. Usar esta frase para culpar a un enfermo es hacerle daño."],
  ),
  "pasion/1": t(
    ["¿Por qué Juan no cuenta el pan y el vino?", "Los otros evangelios lo cuentan en esa cena. Juan pone en su lugar el lavado de pies, y había hablado del pan en el capítulo 6. Quizá daba lo otro por conocido."],
    ["¿Se sigue haciendo?", "Sí. En muchas iglesias se lavan los pies a varias personas el Jueves Santo. Algunas comunidades lo hacen más a menudo."],
  ),
  "pasion/2": t(
    ["¿Qué es «este vaso»?", "Una copa, imagen de algo que hay que beber aunque sea amargo. En los profetas aparece como símbolo de sufrimiento. Jesús pide que se la aparten."],
    ["¿Qué significa Getsemaní?", "Prensa de aceite. Era un lugar con olivos junto a Jerusalén. Hoy se enseña allí un huerto con árboles muy viejos, aunque no de aquella época."],
  ),
  "pasion/3": t(
    ["¿Por qué mataron a Jesús?", "Lo condenó el gobernador romano, y el cartel decía rey de los judíos: una acusación política. Los evangelios cuentan que lo entregaron dirigentes del templo. Culpar de ello al pueblo judío ha causado un daño enorme y es falso."],
    ["¿Están todas las frases en todos los manuscritos?", "Algunos manuscritos antiguos de Lucas no tienen «Padre, perdónalos». Otros muchos sí. Los estudiosos discuten si se añadió o se quitó."],
  ),
  "pasion/4": t(
    ["¿Era María Magdalena una prostituta?", "Los evangelios no lo dicen. La confundieron con otra mujer en un sermón famoso del siglo sexto. Aquí es la primera testigo, y la tradición cristiana la ha llamado apóstol de los apóstoles."],
    ["¿Por qué le dice «No me toques»?", "También se puede traducir como suéltame o no me retengas. Parece que María lo está abrazando. La razón que da es que aún no ha subido al Padre, una frase que se ha explicado de muchas maneras. Después la manda a contárselo a los demás."],
  ),
  "hechos/1": t(
    ["¿Qué era Pentecostés antes de esto?", "Una fiesta judía, Shavuot, que se sigue celebrando siete semanas después de la Pascua. Nació como fiesta de la cosecha y, con el tiempo, recordó también la entrega de la ley en el Sinaí. Muchos viajaban a Jerusalén para celebrarla."],
    ["¿Hablaban otros idiomas o los entendían?", "El texto dice las dos cosas: ellos hablan en otras lenguas y cada uno oye la suya. No aclara cómo. Lo que subraya es que nadie queda fuera."],
  ),
  "hechos/2": t(
    ["¿Le cambió Jesús el nombre a Pablo?", "No. Tenía los dos: Saulo entre los judíos y Pablo entre los romanos. El libro de los Hechos empieza a llamarlo Pablo más adelante, cuando viaja por otros países."],
    ["¿Qué es «dar coces contra el aguijón»?", "Un refrán de campo. El aguijón era el palo con punta para guiar a los bueyes: si el animal le daba una patada, se hacía daño él solo."],
  ),
  "cartas/1": t(
    ["¿Qué es un «címbalo que retiñe»?", "Un platillo de metal, muy ruidoso. Corinto era famosa por su bronce, y los platillos sonaban en fiestas y templos. Pablo dice que hasta la lengua de los ángeles, sin amor, es solo ruido."],
    ["¿Por qué el amor es mayor que la fe?", "Pablo no lo explica mucho. Suele entenderse que la fe y la esperanza hacen falta mientras no vemos del todo. El amor, en cambio, sigue cuando ya se ve."],
  ),
  "cartas/2": t(
    ["¿Es una descripción del cielo?", "Está escrito con imágenes. Habla de un cielo nuevo y una tierra nueva, y muchos lo entienden como este mundo renovado. Otros piensan en uno distinto que ocupa su lugar. El texto no da más detalles."],
    ["¿Quién es Juan?", "Alguien que se presenta con ese nombre, desterrado en la isla de Patmos. La tradición lo identifica con el apóstol. Muchos estudiosos creen que era otro Juan."],
  ),

  "jonas/1": t(
    ["¿Dónde estaba Tarsis?", "No se sabe con certeza. Muchos la sitúan en el sur de la península ibérica, en Tartesos. Lo claro es que quedaba en dirección contraria a Nínive, lo más lejos posible."],
    ["¿Por qué los marineros no quieren tirarlo?", "Intentan remar hacia tierra antes de hacerlo y piden perdón. El relato deja mejor a esos extranjeros que al profeta, que dormía mientras ellos rezaban."],
  ),
  "jonas/2": t(
    ["¿Era una ballena?", "El texto dice «un gran pez», sin más. La ballena llegó después, con las traducciones y las imágenes. Al libro le interesa poco el animal y mucho la oración."],
    ["¿Ocurrió de verdad?", "No hay acuerdo. Hay quien lo lee como un hecho y quien lo lee como un relato con enseñanza, parecido a una parábola. La pregunta que deja el libro es la misma en los dos casos."],
  ),
  "jonas/3": t(
    ["¿Qué era Nínive?", "Una gran ciudad de Asiria, el imperio que destruyó el reino de Israel. Para quien escuchaba la historia era la ciudad del enemigo."],
    ["¿Por qué ayunan hasta los animales?", "Muchos lo leen como una exageración buscada: cambia todo el mundo, del rey al ganado. El mensaje de Jonás tiene una sola frase y consigue más que muchos discursos de otros profetas."],
  ),
  "jonas/4": t(
    ["¿Por qué se enfada Jonás?", "Porque Nínive se salva. Lo dice él mismo: sabía que Dios era clemente, y por eso había huido al principio."],
    ["¿Cómo termina el libro?", "Con una pregunta sin contestar. Dios le pregunta si no ha de tener piedad de una ciudad tan grande. No sabemos qué responde Jonás, y quien lee se queda con la pregunta."],
  ),
  "historia-rut/1": t(
    ["¿Por qué se marcharon a Moab?", "Había hambre en Belén. Moab era tierra vecina y, a menudo, enemiga. Allí mueren el marido de Noemí y sus dos hijos, y ella se queda con sus nueras."],
    ["¿Por qué quiere llamarse Mara?", "Noemí suena a «agradable» y Mara significa «amarga». Dice que se fue llena y vuelve vacía. Lo dice con Rut a su lado, y el libro no lo comenta."],
  ),
  "historia-rut/2": t(
    ["¿Qué es espigar?", "Recoger lo que queda en el campo tras la siega. La ley de Israel mandaba dejarlo para los pobres, los extranjeros y las viudas. Rut era las tres cosas."],
    ["¿Quién es Booz?", "Un pariente del marido de Noemí, con tierras y buena posición. Pide que nadie moleste a Rut y que dejen caer espigas a propósito para ella."],
  ),
  "historia-rut/3": t(
    ["¿Qué pasa en la era?", "Rut va de noche y se acuesta a los pies de Booz. Al pedirle que extienda su capa sobre ella le está pidiendo matrimonio. El relato juega con el riesgo de la escena y subraya que él la respeta."],
    ["¿Qué es un «redentor»?", "Un pariente cercano que podía recuperar las tierras de la familia y cuidar de quien quedaba desamparado. Booz lo es, pero avisa de que hay otro con más derecho."],
  ),
  "historia-rut/4": t(
    ["¿Por qué se quita el zapato?", "Era una forma de cerrar un trato delante de testigos. El propio libro lo explica como una costumbre antigua, así que quizá ya resultaba rara cuando se escribió."],
    ["¿Por qué acaba con una lista de nombres?", "Porque el último es David. Una extranjera de Moab resulta ser bisabuela del rey más famoso de Israel. Para muchos lectores, ahí está la fuerza del final."],
  ),
  "jose/1": t(
    ["¿Qué tenía de especial la túnica?", "Se suele traducir «de colores», aunque el hebreo es dudoso y puede ser una túnica larga, con mangas. En cualquier caso era un regalo que marcaba al hijo preferido."],
    ["¿Hace mal en contar sus sueños?", "El texto no lo juzga. Cuenta que sus hermanos ya lo odiaban y que con los sueños lo odian más. Jacob le riñe, pero se queda pensando en ello."],
  ),
  "jose/2": t(
    ["¿Por qué lo venden?", "Judá da dos razones: matarlo no les trae ningún provecho y, al fin y al cabo, es su hermano. Los demás aceptan. Rubén, que quería salvarlo, había propuesto antes dejarlo en el pozo."],
    ["¿Quiénes se lo llevan?", "El pasaje nombra a ismaelitas y a madianitas. Algunos creen que son dos nombres para el mismo grupo y otros, que se unieron dos versiones antiguas de la historia."],
  ),
  "jose/3": t(
    ["¿Por qué está en la cárcel?", "La mujer de su amo lo acusa en falso después de que él la rechazara. No le dejan defenderse, o al menos el relato no recoge ninguna defensa."],
    ["¿Qué quiere decir que Dios estaba con él?", "El texto lo repite cuando es esclavo y cuando está preso. No significa que todo le vaya bien: sigue encerrado. Cuenta que no estaba solo y que la gente confiaba en él."],
  ),
  "jose/4": t(
    ["¿Qué anunciaban los sueños del faraón?", "Siete años de abundancia y siete de hambre. José no se queda en la explicación: propone guardar grano y nombrar a alguien que lo organice."],
    ["¿Es un hecho histórico?", "No se ha encontrado ninguna fuente egipcia que nombre a José. Hay detalles que encajan con Egipto y otros difíciles de situar. Los estudiosos no coinciden en la fecha ni en el origen del relato."],
  ),
  "jose/5": t(
    ["¿Les perdona o les quita importancia?", "No se la quita. Se presenta como el hermano que vendieron: lo dice con todas las letras. Después les pide que no se entristezcan por ello."],
    ["¿Dice que Dios quiso que lo vendieran?", "José lee su vida así: Dios lo envió delante para salvar vidas. Es su mirada años después. Las tradiciones discuten cómo encajan ahí la culpa de los hermanos y el plan de Dios."],
  ),
  "pedro/1": t(
    ["¿Por qué le dice «apártate de mí»?", "Tras la pesca, Simón se asusta y se ve indigno. Jesús no discute lo que dice de sí mismo. Le contesta «no temas» y le propone otra tarea."],
    ["¿Lo dejaron todo de golpe?", "Lucas lo cuenta así. En otros pasajes Pedro conserva casa y suegra, y vuelve a pescar. «Dejarlo todo» marca un cambio de vida, aunque no sabemos cada detalle."],
  ),
  "pedro/2": t(
    ["¿Por qué se hunde?", "Mateo dice que vio el viento fuerte y tuvo miedo. Hasta entonces caminaba. Pide ayuda con una frase muy corta y la mano llega enseguida."],
    ["¿Es un reproche «hombre de poca fe»?", "Lo es, y llega cuando ya lo tiene sujeto. En Mateo, Jesús lo dice varias veces a sus discípulos: tener poca fe no es lo mismo que no tener ninguna."],
  ),
  "pedro/3": t(
    ["¿Qué significa el nombre Pedro?", "Piedra. En arameo es Cefas, y así lo llama Pablo en dos de sus cartas. Su nombre de siempre era Simón."],
    ["¿Se refiere a los papas?", "La Iglesia católica ve aquí el origen de esa autoridad. Muchas iglesias protestantes entienden que la roca es la fe que Pedro acaba de confesar. Las ortodoxas honran a Pedro, pero no aceptan que el papa mande sobre todas las iglesias."],
  ),
  "pedro/4": t(
    ["¿Por qué lo niega?", "El texto no da motivos. Es de noche, han detenido a Jesús y tres personas lo reconocen. Unas horas antes había dicho que estaba dispuesto a morir con él."],
    ["¿Qué tiene que ver el gallo?", "Jesús le había avisado de que lo negaría tres veces antes de que cantara. En Lucas, además, se cruzan la mirada. Pedro sale y llora."],
  ),
  "pedro/5": t(
    ["¿Por qué se lo pregunta tres veces?", "Muchos lo relacionan con las tres negaciones. El texto no lo dice, pero la escena ocurre también junto a unas brasas, como aquella noche. Pedro se entristece a la tercera."],
    ["¿Qué le pide?", "Que cuide de otros: «apacienta mis ovejas». No le pide explicaciones ni le recuerda lo que hizo. Le da una responsabilidad."],
  ),
  "jeremias/1": t(
    ["¿Era un niño?", "La palabra hebrea vale para un niño o un joven. Jeremías la usa como excusa: no sabe hablar. La respuesta no discute su edad, le promete compañía."],
    ["¿Qué hacía un profeta?", "Hablaba en nombre de Dios. Más que adivinar el futuro, decía en público lo que estaba torcido en su sociedad y adónde llevaba. Por eso muchos acabaron mal con reyes y sacerdotes."],
  ),
  "jeremias/2": t(
    ["¿Por qué un alfarero?", "Jeremías ve cómo una vasija sale mal y el alfarero hace otra con el mismo barro. La imagen une dos ideas: el barro está en sus manos y todavía se puede rehacer."],
    ["¿Quita la libertad?", "El capítulo sigue diciendo que, si un pueblo cambia, también cambia lo anunciado. Así que el barro, aquí, tiene algo que decir. Otras lecturas ponen más peso en el poder del alfarero."],
  ),
  "jeremias/3": t(
    ["¿Le habla así a Dios?", "Sí. Le dice que lo ha engañado y que se ríen de él todo el día. El libro guarda varias quejas suyas, conocidas como las confesiones de Jeremías."],
    ["¿Qué es ese fuego en los huesos?", "Intenta callarse y no puede: el mensaje le quema por dentro. Describe a alguien atrapado entre hablar y sufrir por ello."],
  ),
  "jeremias/4": t(
    ["¿Por qué les pide que planten huertos?", "Otros profetas prometían una vuelta rápida. Jeremías les dice que va para largo y que vivan: casas, huertos, hijos. Incluso que pidan por la ciudad que los tiene cautivos."],
    ["¿Cuánto duró el destierro?", "La carta habla de setenta años. Desde que se llevaron a los que reciben la carta hasta el permiso para volver pasaron unos sesenta; desde la destrucción de Jerusalén, unos cincuenta. Por eso hay quien lee setenta como número redondo, el de una vida."],
  ),
  "jeremias/5": t(
    ["¿Escribió Jeremías este libro?", "La tradición se lo atribuye, y por eso en las Biblias cristianas va detrás del suyo. El texto no lleva firma y muchos estudiosos piensan en varios autores que vivieron la caída de Jerusalén."],
    ["¿Qué son el ajenjo y la hiel?", "Dos cosas muy amargas. Quien habla no esconde lo que siente. La esperanza llega después de decirlo, no en lugar de decirlo."],
  ),
  "babel/1": t(
    ["¿Qué tiene de malo construir una torre?", "El texto da dos motivos: hacerse un nombre y no dispersarse. Unos leen un relato sobre el orgullo y otros, sobre un poder que quiere a todo el mundo igual y en el mismo sitio."],
    ["¿Existió la torre?", "En Mesopotamia había zigurats, torres escalonadas de ladrillo, y uno muy conocido en Babilonia. El relato juega con el nombre: suena parecido al verbo hebreo «confundir»."],
  ),
  "daniel/1": t(
    ["¿Por qué lo echan al foso?", "Unos funcionarios envidiosos consiguen una ley que prohíbe rezar a nadie que no sea el rey durante treinta días. Daniel sigue rezando con la ventana abierta."],
    ["¿Por qué no lo salva el rey?", "Quiere hacerlo y no puede: su propia ley no se puede revocar. El relato muestra a un hombre poderoso atrapado por lo que ha firmado, que pasa la noche sin dormir."],
  ),

  "salmos/1": t(
    ["¿Por qué un árbol?", "En una tierra seca, un árbol junto al agua es señal de vida segura. Da fruto «en su tiempo», no todo el año. El salmo lo opone a la paja que se lleva el viento."],
    ["¿Por qué es el primero?", "Parece puesto como entrada a todo el libro: presenta dos caminos y a alguien que medita. Después vienen quejas, dudas y fiestas, mucho menos ordenadas."],
  ),
  "salmos/2": PSALM8,
  "salmos/3": t(
    ["¿Por qué cambia de escena?", "Empieza con un pastor y termina con una mesa. En las dos alguien cuida: primero guía y después recibe en casa como a un invitado."],
    ["¿Qué significa ungir con aceite?", "Era una atención al huésped, para refrescar la piel tras el viaje. También se ungía a los reyes. Aquí encaja con el banquete: la copa está rebosando."],
  ),
  "salmos/5": t(
    ["¿Dónde está quien habla?", "Lejos del templo. Recuerda cuando iba con la multitud y ahora le preguntan «¿dónde está tu Dios?». Más adelante nombra el Hermón y el Jordán, al norte."],
    ["¿Por qué se pregunta a sí mismo?", "«¿Por qué te abates, oh alma mía?» se repite como un estribillo. Es una conversación interior: una parte de él está hundida y otra intenta sostenerla."],
  ),
  "salmos/6": t(
    ["¿La ayuda viene de los montes?", "Esta traducción antigua lo deja así, pero en hebreo es una pregunta: mira los montes y se pregunta de dónde le vendrá la ayuda. La respuesta está en el versículo siguiente: de quien hizo el cielo y la tierra."],
    ["¿Para qué se cantaba?", "Es uno de los cánticos graduales, quince salmos ligados a la subida a Jerusalén. Por eso habla de pies que no resbalan, del sol y de la noche."],
  ),
  "monte/1": t(
    ["¿Quiénes son «los pobres en espíritu»?", "Se suele entender como quienes saben que no se bastan solos. Lucas dice simplemente «los pobres». Se discute cuánto habla cada texto de dinero y cuánto de actitud."],
    ["¿Es una lista de normas?", "No, es otra cosa. Llama dichosa a gente que nadie envidiaba: quien llora, quien tiene hambre de justicia, quien es perseguido. Da la vuelta a lo que se tenía por éxito."],
  ),
  "monte/2": t(
    ["¿Cómo puede la sal perder el sabor?", "La sal de entonces venía mezclada con otros minerales. Si la humedad se llevaba la sal, quedaba un polvo inútil. La imagen avisa de algo que ya no sirve para lo suyo."],
    ["¿No dice luego que no se presuma?", "Sí, en el capítulo 6. Aquí se trata de que lo bueno se vea y ayude. Allí, de no hacerlo para que te aplaudan. La diferencia está en para quién se hace."],
  ),
  "monte/3": t(
    ["¿Poner la otra mejilla es dejarse pegar?", "El texto habla de no devolver el golpe. Hay quien ve una forma de resistir sin violencia. No es un consejo para quien sufre maltrato: ahí lo primero es ponerse a salvo."],
    ["¿Qué era «ojo por ojo»?", "Una ley que limitaba la venganza: no más daño del recibido. Jesús propone ir un paso más allá y cortar la cadena. En cambio, «aborrecerás a tu enemigo» no aparece en la ley de Moisés, que incluso manda ayudar al enemigo si se le pierde un animal."],
  ),
  "monte/4": t(
    ["¿Qué significa «santificado sea tu nombre»?", "Que se reconozca como santo, distinto. En la Biblia, el nombre representa a la persona. Es una petición, como las que siguen: que venga tu reino, que se haga tu voluntad."],
    ["¿Por qué dice «deudas»?", "En arameo, deuda y falta se decían con la misma palabra. Mateo escribe deudas y Lucas, pecados. Por eso hay versiones distintas del padrenuestro."],
  ),
  "monte/5": LILIES,
  "monte/6": t(
    ["¿Dice que nunca opine de nadie?", "Lo que critica es corregir a otro sin mirarse. Termina diciendo que saques primero tu viga y entonces verás para ayudarle con la mota."],
    ["¿Es una broma lo de la viga?", "Tiene humor, sí. Es una exageración de taller: alguien con un madero en el ojo intentando quitar una mota. La gente que escuchaba seguramente se rio."],
  ),
  "monte/7": t(
    ["¿Qué diferencia a las dos casas?", "Por fuera, ninguna. Las dos reciben la misma lluvia y el mismo viento. La diferencia está debajo: en la parábola, la roca es escuchar y además hacer."],
    ["¿Promete que no habrá tormentas?", "No. La lluvia cae sobre las dos casas. Lo que cambia es que una sigue en pie después."],
  ),
  "palabras/2": t(
    ["¿Qué es «árbol de vida»?", "Una imagen de algo que da vida y sigue dándola. Recuerda al árbol del Edén. Proverbios la usa para la sabiduría y, aquí, para una lengua que cura."],
    ["¿Una respuesta suave es ceder?", "No tiene por qué. Se puede decir que no con suavidad. El proverbio compara tonos, no quién gana."],
  ),
  "palabras/3": t(
    ["¿Por qué lo llama vergüenza?", "Contestar sin escuchar deja en evidencia a quien habla. En aquella cultura el honor pesaba mucho, así que era una advertencia seria."],
    ["¿Qué es un ánimo «angustiado»?", "El versículo dice que el ánimo sostiene en la enfermedad, pero pregunta quién soporta un ánimo roto. Reconoce que hay dolores por dentro más difíciles de llevar."],
  ),
  "palabras/7": t(
    ["¿Qué son las «estocadas de espada»?", "Palabras dichas sin pensar que hieren como un arma. El mismo versículo pone al lado lo contrario: la lengua de los sabios es medicina."],
    ["¿La mentira siempre se descubre?", "El proverbio dice que dura un momento y que la verdad permanece. Es una observación general, más que una garantía para cada caso."],
  ),
  "parabolas/1": t(
    ["¿No es raro dejar a las noventa y nueve?", "Hoy nos choca, y muchos ven ahí una exageración. Jesús, en cambio, lo pregunta como si cualquiera fuera a hacerlo. La parábola exagera la alegría de encontrar a una sola."],
    ["¿Por qué la cuenta Jesús?", "Le critican por comer con gente mal vista. Contesta con tres historias seguidas sobre algo perdido: una oveja, una moneda y un hijo."],
  ),
  "parabolas/2": t(
    ["¿Cuánto valía una dracma?", "Más o menos el jornal de un día. Para una mujer que tenía diez, perder una era un problema serio."],
    ["¿Por qué enciende una luz?", "Las casas sencillas tenían poca ventana y suelo de tierra o piedra. La escena muestra una búsqueda paciente: barrer, alumbrar y mirar despacio."],
  ),
  "parabolas/3": PRODIGAL,
  "parabolas/4": t(
    ["¿Tiene razón el hermano mayor?", "Ha trabajado años y nadie le ha hecho una fiesta. El padre no le dice que mienta. Sale también a buscarlo y le recuerda: «todas mis cosas son tuyas»."],
    ["¿Entra al final?", "No lo sabemos. La historia se corta con él fuera. Quienes criticaban a Jesús quedaban en ese mismo lugar: dentro o fuera de la fiesta."],
  ),
  "parabolas/5": t(
    ["¿Por qué un samaritano?", "Judíos y samaritanos se despreciaban desde hacía siglos. Quien escuchaba esperaba que el bueno fuera de los suyos. Jesús pone de ejemplo al que nadie habría elegido."],
    ["¿Por qué no paran los otros dos?", "El texto no lo explica. Se ha hablado de normas de pureza y de miedo a los ladrones. Lo que cuenta es que los tres lo ven y solo uno se acerca."],
  ),
  "parabolas/6": t(
    ["¿La mostaza se hace un árbol?", "Es más bien un arbusto grande. La exageración subraya el contraste entre una semilla casi invisible y algo donde anidan los pájaros."],
    ["¿Qué hace la levadura?", "Actúa sin que se vea y cambia toda la masa. Llama la atención porque en otros textos la levadura es imagen de algo malo. Aquí no."],
  ),
  "parabolas/7": t(
    ["¿Por qué siembra en cualquier sitio?", "Se sembraba a voleo y parte caía en el camino o entre piedras. Algunos ven también generosidad: el sembrador no elige de antemano dónde merece la pena."],
    ["¿Qué significa cada terreno?", "Un poco más adelante, el mismo capítulo lo explica como maneras de escuchar: sin entender, con entusiasmo que dura poco, con demasiadas preocupaciones o dando fruto."],
  ),
};
