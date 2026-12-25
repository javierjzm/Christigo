// Ortografía de hoy para la Reina-Valera 1909. Solo quita tildes que ya no se usan: ninguna palabra cambia por otra.
const OLD = { á: "a", é: "e", ó: "o", ú: "u", fué: "fue", fuí: "fui", dió: "dio", vió: "vio" };
const WORD = /(?<!\p{L})(á|é|ó|ú|fué|fuí|dió|vió)(?!\p{L})/giu;

export const modern = (text) => text.replace(WORD, (word) => {
  const now = OLD[word.toLowerCase()];
  return word[0] === word[0].toLowerCase() ? now : now[0].toUpperCase() + now.slice(1);
});
