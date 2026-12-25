// Ortografía de hoy para la Reina-Valera 1909. Solo quita tildes que ya no se usan: ninguna palabra cambia por otra.
const OLD = { á: "a", é: "e", ó: "o", ú: "u", fué: "fue", fuí: "fui", dió: "dio", vió: "vio" };
/** "oir" y "reir" llevan tilde; "destruído" y "huída" ya no. */
const HIATUS = /(?<!\p{L})(?:(des|entre)?o|(son)?re|fre)ir(?!\p{L})/giu;
const DIPHTHONG = /(?<=\p{L}u)í(?=d[oa]s?(?!\p{L}))/giu;
const WORD = /(?<!\p{L})(á|é|ó|ú|fué|fuí|dió|vió)(?!\p{L})/giu;

export const modern = (text) => text.replace(WORD, (word) => {
  const now = OLD[word.toLowerCase()];
  return word[0] === word[0].toLowerCase() ? now : now[0].toUpperCase() + now.slice(1);
})
  .replace(HIATUS, (word) => word.slice(0, -2) + (word.endsWith("R") ? "ÍR" : "ír"))
  .replace(DIPHTHONG, "i");
