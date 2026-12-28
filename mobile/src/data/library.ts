// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/** Un grupo de libros de la Biblia, con una línea de qué cuenta cada uno. */
export type BookGroup = { name: string; about: string; testament: "Antiguo Testamento" | "Nuevo Testamento"; books: Record<string, string> };

/** Los 66 libros en su orden, por grupos. */
export const LIBRARY: BookGroup[] = [
  {
    name: "La Ley", testament: "Antiguo Testamento", about: "Del principio del mundo a las puertas de la tierra prometida.",
    books: {
      GEN: "La creación, Noé, Abraham y la familia de la que nace Israel.",
      EXO: "Moisés saca al pueblo de Egipto y recibe los diez mandamientos.",
      LEV: "Normas sobre el culto, la pureza y cómo tratar al prójimo.",
      NUM: "Cuarenta años de camino por el desierto, con quejas y dudas.",
      DEU: "Moisés repasa la ley y se despide antes de morir.",
    },
  },
  {
    name: "Historia", testament: "Antiguo Testamento", about: "De la entrada en Canaán a la vuelta del destierro.",
    books: {
      JOS: "La caída de Jericó y el reparto de la tierra.",
      JDG: "Débora, Gedeón y Sansón, en los tiempos en que no había rey.",
      RUT: "Una viuda extranjera se queda con su suegra y empieza de nuevo.",
      "1SA": "Samuel, el rey Saúl y el joven David frente a Goliat.",
      "2SA": "David es rey: lo que gana, lo que hace mal y lo que le cuesta.",
      "1KI": "Salomón y el templo, el reino partido en dos y el profeta Elías.",
      "2KI": "El profeta Eliseo y la caída de los dos reinos.",
      "1CH": "Largas listas de familias y el reinado de David, contado otra vez.",
      "2CH": "Del templo de Salomón al destierro, con los reyes de Judá.",
      EZR: "Vuelven del destierro y levantan de nuevo el templo.",
      NEH: "La muralla de Jerusalén, reconstruida entre todos.",
      EST: "Una reina judía se juega la vida para salvar a su pueblo.",
    },
  },
  {
    name: "Poesía", testament: "Antiguo Testamento", about: "Oraciones, consejos y preguntas sobre la vida.",
    books: {
      JOB: "Un hombre bueno lo pierde todo y pregunta por qué.",
      PSA: "Ciento cincuenta oraciones y cantos, de alegría y de angustia.",
      PRO: "Consejos breves para la vida de cada día.",
      ECC: "Alguien lo ha probado todo y se pregunta qué merece la pena.",
      SOL: "Poemas de amor entre dos que se buscan.",
    },
  },
  {
    name: "Profetas", testament: "Antiguo Testamento", about: "Personas que hablan en nombre de Dios en tiempos difíciles.",
    books: {
      ISA: "Avisos a Jerusalén y consuelo para un pueblo desterrado.",
      JER: "Un profeta anuncia la caída de Jerusalén y sufre por ello.",
      LAM: "Cinco poemas de duelo por Jerusalén destruida.",
      EZE: "Visiones de un profeta desterrado, como la de los huesos secos.",
      DAN: "Daniel lejos de su tierra, el foso de los leones y varias visiones.",
      HOS: "Un matrimonio roto, como imagen de Dios y su pueblo.",
      JOE: "Una plaga de langostas y la promesa del Espíritu.",
      AMO: "Un pastor denuncia a los ricos que pisan a los pobres.",
      OBA: "El más corto del Antiguo Testamento: un reproche a Edom.",
      JON: "Un profeta huye de su encargo y acaba dentro de un pez.",
      MIC: "Contra los jueces que se venden, y la promesa sobre Belén.",
      NAH: "El anuncio de la caída de Nínive.",
      HAB: "Un profeta pregunta a Dios por qué permite la injusticia.",
      ZEP: "El día del juicio y un final de canto y alegría.",
      HAG: "Una llamada a terminar el templo que quedó a medias.",
      ZEC: "Visiones para animar a quienes reconstruyen Jerusalén.",
      MAL: "Preguntas y respuestas entre Dios y un pueblo cansado.",
    },
  },
  {
    name: "Evangelios", testament: "Nuevo Testamento", about: "La vida de Jesús, contada cuatro veces.",
    books: {
      MAT: "Los sabios de Oriente, el Sermón del monte y muchas parábolas.",
      MAR: "El evangelio más corto y el que va más deprisa.",
      LUK: "El pesebre, el buen samaritano y el hijo pródigo.",
      JOH: "Largas conversaciones de Jesús, y quién dice que es.",
    },
  },
  {
    name: "Los primeros cristianos", testament: "Nuevo Testamento", about: "Qué hicieron después quienes seguían a Jesús.",
    books: { ACT: "De Jerusalén a Roma, con Pedro y con Pablo." },
  },
  {
    name: "Cartas", testament: "Nuevo Testamento", about: "Escritas a las primeras comunidades y a personas concretas.",
    books: {
      ROM: "Pablo explica la fe y la gracia a los cristianos de Roma.",
      "1CO": "Respuestas a una comunidad dividida, y la página sobre el amor.",
      "2CO": "Pablo habla de lo que ha sufrido y defiende su tarea.",
      GAL: "La libertad, y si hace falta cumplir la ley judía.",
      EPH: "La unidad de la Iglesia y cómo vivir unos con otros.",
      PHI: "Una carta serena, escrita desde la cárcel.",
      COL: "Quién es Cristo y qué cambia eso en la vida diaria.",
      "1TH": "Ánimo para una comunidad joven que espera la vuelta de Jesús.",
      "2TH": "Calma ante los rumores del fin, y a seguir trabajando.",
      "1TI": "Consejos a Timoteo para cuidar de una comunidad.",
      "2TI": "Una despedida desde la cárcel, para que Timoteo no se rinda.",
      TIT: "Instrucciones para las comunidades de la isla de Creta.",
      PHM: "Pablo pide que reciban como a un hermano a Onésimo, un esclavo.",
      HEB: "Jesús, explicado a partir de los sacerdotes de Israel.",
      JAM: "La fe se nota en lo que se hace y en cómo se habla.",
      "1PE": "Ánimo para quienes sufren por ser cristianos.",
      "2PE": "Avisos contra los falsos maestros.",
      "1JO": "Dios es amor, y se nota en cómo se quiere a los demás.",
      "2JO": "Trece versículos sobre el amor y la verdad.",
      "3JO": "Una nota a un amigo que acoge a quienes viajan predicando.",
      JUD: "Una carta corta contra quienes engañan a la comunidad.",
    },
  },
  {
    name: "El final", testament: "Nuevo Testamento", about: "El último libro de la Biblia.",
    books: { REV: "Visiones del juicio y de un mundo nuevo, sin lágrimas." },
  },
];
