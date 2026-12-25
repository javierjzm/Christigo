/** Voz instalada en el teléfono, como la describe expo-speech. */
export type PhoneVoice = { identifier: string; language: string; quality?: string };

/** Las voces de broma y las muy antiguas del iPhone. */
const ODD = /eloquence|speech\.synthesis\.voice/i;
const quality = (v: PhoneVoice) =>
  /premium|natural|neural/i.test(v.identifier) ? 3 : /enhanced/i.test(v.identifier) || v.quality === "Enhanced" ? 2 : 1;

/** La mejor voz en español de las que hay: primero la de España y, de esas, la más natural. */
export function bestVoice(voices: PhoneVoice[]): string | undefined {
  const score = (v: PhoneVoice) => (/^es[-_]es/i.test(v.language) ? 10 : 0) + quality(v);
  return voices.filter((v) => /^es\b|^es[-_]/i.test(v.language) && !ODD.test(v.identifier))
    .reduce<PhoneVoice | undefined>((best, v) => (!best || score(v) > score(best) ? v : best), undefined)?.identifier;
}

/** Parte un texto largo por el final de una frase: los teléfonos no leen más de unas 4.000 letras de una vez. */
export function speechParts(text: string, max = 3000): string[] {
  const parts: string[] = [];
  let rest = text.trim();
  while (rest.length > max) {
    const ends = [...rest.slice(0, max).matchAll(/[.;:?!]»?(?=\s)/g)].at(-1);
    const cut = ends ? ends.index + ends[0].length : Math.max(rest.lastIndexOf(" ", max), 1);
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut).trim();
  }
  return rest ? [...parts, rest] : parts;
}
