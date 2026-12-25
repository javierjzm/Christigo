// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
export type PlanDay = { title: string; ref: string; question: string };
export type Plan = { id: string; name: string; summary: string; premium: boolean; days: PlanDay[] };

export const PLANS: Plan[] = [
  {
    id: "salmos",
    name: "Siete salmos",
    summary: "Alegría, miedo, asombro y descanso en los poemas más leídos de la Biblia.",
    premium: false,
    days: [
      { title: "Un árbol junto al agua", ref: "PSA 1:1-3", question: "¿Qué te nutre en esta etapa?" },
      { title: "Mirar el cielo", ref: "PSA 8:3-9", question: "¿Cuándo fue la última vez que algo te asombró?" },
      { title: "El pastor", ref: "PSA 23:1-6", question: "¿Qué imagen del salmo se te queda?" },
      { title: "Una sola cosa", ref: "PSA 27:1-5", question: "Si pidieras una sola cosa hoy, ¿cuál sería?" },
      { title: "Sed", ref: "PSA 42:1-5", question: "¿Qué echas de menos?" },
      { title: "Alzar los ojos", ref: "PSA 121:1-8", question: "¿De dónde suele venir tu ayuda?" },
      { title: "Conocido", ref: "PSA 139:1-12", question: "¿Con quién puedes mostrarte tal como eres?" },
    ],
  },
  {
    id: "monte",
    name: "El Sermón del monte",
    summary: "Siete fragmentos del discurso más conocido de Jesús, en el evangelio de Mateo.",
    premium: false,
    days: [
      { title: "Bienaventurados", ref: "MAT 5:1-12", question: "¿Qué bienaventuranza te sorprende más?" },
      { title: "Sal y luz", ref: "MAT 5:13-16", question: "¿Dónde puedes aportar algo hoy?" },
      { title: "Más allá de devolver el golpe", ref: "MAT 5:38-48", question: "¿Qué te parece más difícil de este texto?" },
      { title: "Una oración breve", ref: "MAT 6:5-13", question: "¿Qué frase dirías con tus propias palabras?" },
      { title: "Los lirios del campo", ref: "MAT 6:25-34", question: "¿Qué preocupación puedes dejar para mañana?" },
      { title: "La paja y la viga", ref: "MAT 7:1-5", question: "¿A quién podrías mirar con más calma?" },
      { title: "La casa sobre la roca", ref: "MAT 7:24-27", question: "¿Qué cimientos cuidas en tu vida?" },
    ],
  },
  {
    id: "palabras",
    name: "Hablar y escuchar",
    summary: "Consejos antiguos sobre conversaciones difíciles, de Proverbios a Santiago.",
    premium: false,
    days: [
      { title: "Pronto para oír", ref: "JAM 1:19-20", question: "¿Con quién quieres escuchar más hoy?" },
      { title: "La respuesta blanda", ref: "PRO 15:1-4", question: "¿Qué frase habrías dicho de otra forma?" },
      { title: "Responder antes de oír", ref: "PRO 18:13-15", question: "¿Qué pregunta podrías hacer antes de opinar?" },
      { title: "Un fuego pequeño", ref: "JAM 3:3-10", question: "¿Qué palabras tuyas han hecho bien?" },
      { title: "Manzanas de oro", ref: "PRO 25:11-12", question: "¿Qué elogio sincero tienes pendiente?" },
      { title: "Palabras que edifican", ref: "EPH 4:29-32", question: "¿Cómo te gusta que te hablen cuando te equivocas?" },
      { title: "La lengua que cura", ref: "PRO 12:18-20", question: "¿Qué te llevas de esta semana?" },
    ],
  },
  {
    id: "rut",
    name: "Rut, de principio a fin",
    summary: "Una historia completa sobre lealtad, migración y volver a empezar.",
    premium: false,
    days: [
      { title: "Tres viudas", ref: "RUT 1:1-14", question: "¿Qué pierde cada una de ellas?" },
      { title: "Dondequiera que vayas", ref: "RUT 1:15-22", question: "¿Quién te ha acompañado sin tener que hacerlo?" },
      { title: "En el campo de Booz", ref: "RUT 2:1-13", question: "¿Cuándo te hizo bien la amabilidad de alguien desconocido?" },
      { title: "Pan compartido", ref: "RUT 2:14-23", question: "¿Qué gesto de generosidad ves en la escena?" },
      { title: "La era de noche", ref: "RUT 3:1-13", question: "¿Qué arriesga Rut en este capítulo?" },
      { title: "A la puerta de la ciudad", ref: "RUT 4:1-12", question: "¿Qué compromisos haces delante de otras personas?" },
      { title: "Un hijo para Noemí", ref: "RUT 4:13-17", question: "¿Cómo ha cambiado Noemí desde el principio?" },
    ],
  },
  {
    id: "parabolas",
    name: "Siete parábolas",
    summary: "Relatos cortos con final abierto: semillas, monedas, caminos y hermanos.",
    premium: false,
    days: [
      { title: "La oveja", ref: "LUK 15:1-7", question: "¿Desde qué personaje has leído la historia?" },
      { title: "La moneda", ref: "LUK 15:8-10", question: "¿Qué has buscado con paciencia hasta encontrarlo?" },
      { title: "El hijo que vuelve", ref: "LUK 15:11-24", question: "¿Qué detalle del padre te llama la atención?" },
      { title: "El hermano mayor", ref: "LUK 15:25-32", question: "¿Cómo crees que termina la historia?" },
      { title: "El samaritano", ref: "LUK 10:25-37", question: "¿Quién te ha ayudado sin esperarlo?" },
      { title: "Mostaza y levadura", ref: "MAT 13:31-33", question: "¿Qué cosa pequeña está creciendo cerca de ti?" },
      { title: "El sembrador", ref: "MAT 13:1-9", question: "¿Qué te ayuda a que una buena idea eche raíces?" },
    ],
  },
];

/** Historias de la app móvil y sus partes. Aquí solo se necesita para anotar el avance. */
export const STORY_PARTS: Record<string, number> = { jonas: 4, "historia-rut": 4, hijo: 1, babel: 1, salmo8: 1, lirios: 1, daniel: 1, jose: 5, pedro: 5, jeremias: 5 };

/** Etapas que se pueden añadir al camino: los planes y las historias. */
export const STAGE_IDS = [...Object.keys(STORY_PARTS), ...PLANS.map((p) => p.id)];

/** Preguntas que contesta la IA cada día. Toda la IA es de Premium. */
export const MESSAGES_PER_DAY = 50;

export const planById = (id: string) => PLANS.find((p) => p.id === id);
