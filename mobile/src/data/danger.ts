// Generado por scripts/sync.mjs. Edita el original en la carpeta del servidor.
/** Sin tildes ni mayúsculas, para comparar. */
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Frases de alguien en peligro. Prefiere pasarse: el aviso con los teléfonos no hace daño a quien no lo necesita. */
const DANGER = [
  /suicid/, /autolesi/, /sobredosis/,
  /\b(quitarme|acabar con) (la|mi) vida\b/, /\bacabar con todo\b/, /\bquitarme de en medio\b/,
  /\b(matarme|me voy a matar|me quiero matar)\b(?! (a|de) (trabaj|estudi|risa))/,
  /\b(hacerme dano|me hago dano|cortarme|me corto las)\b/,
  /\b(quiero morir|quisiera morir|morirme|me quiero morir|quiero estar muert[oa])\b(?! de (risa|verguenza|ganas|calor|frio|sueno|hambre|amor))/,
  /\bno (quiero|tengo ganas de|merece la pena|vale la pena) (seguir )?(viv|segui)/, /\bestarian mejor sin mi\b/,
  /\bme (pega|pego|pegan|golpea|golpean|maltrata|maltratan|viola|violo|violaron|agredio|agrede)\b/,
  /\bme (amenaza|amenazan|ha amenazado)\b/, /\bme (ha|han) (pegado|golpeado|violado|maltratado|agredido)\b/,
  /\b(maltrato|malos tratos|abuso sexual|abusos sexuales|abusa de mi|abusaron de mi|abuso de mi)\b/,
];
export const inDanger = (text: string) => DANGER.some((rule) => rule.test(plain(text)));
