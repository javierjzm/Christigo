import { formatRef, getPassage, passageText, spokenRef } from "./bible";

export type Link = { ref: string; note: string };
export type Block = { type: "text"; text: string } | { type: "thread"; links: Link[] } | { type: "dispute"; text: string };

const DISPUTE = /^d[oó]nde no hay acuerdo\s*[.:]\s*/i;
/** Lo que sigue al título pasa a ser una frase entera. */
const disputed = (text: string) => { const rest = text.replace(DISPUTE, ""); return rest.charAt(0).toUpperCase() + rest.slice(1); };

/** Otros códigos habituales de los mismos libros: la IA los usa a veces. */
const OTHER: Record<string, string> = { MRK: "MAR", JHN: "JOH", EZK: "EZE", PHP: "PHI", JAS: "JAM", NAM: "NAH", JOL: "JOE", SNG: "SOL", "1JN": "1JO", "2JN": "2JO", "3JN": "3JO" };
const known = (ref: string) => ref.trim().replace(/^\w{3}/, (code) => OTHER[code] ?? code);

/** Una referencia en mitad de una frase se escribe con su nombre: solo abre un pasaje si empieza la línea. */
const inline = (line: string) => line.replace(/\[\[([^\]]+)\]\]/g, (whole, ref: string, at: number) => {
  if (!line.slice(0, at).trim()) return whole;
  return getPassage(known(ref)).length ? formatRef(known(ref)) : "";
}).replace(/ ?\(\s*\)/g, "");

/**
 * Convierte la respuesta de la IA en texto e hilos de pasajes. La IA solo da la referencia, como
 * [[PSA 23:1-4]], y debajo qué aporta; el texto sale de la Biblia de la app. Las referencias que no
 * existen se quitan y su nota queda como texto.
 */
export function parseThread(content: string, writing = false): Block[] {
  // Mientras llega, una referencia a medias no se enseña.
  const text = (writing ? content.replace(/\[\[?[^\]]*\]?$/, "") : content).replaceAll("\r\n", "\n").split("\n").map(inline).join("\n");
  const blocks: Block[] = [];
  const pieces = text.split(/\[\[([^\]]+)\]\]/);
  const push = (paragraph: string) => {
    const clean = paragraph.trim();
    if (!clean) return;
    blocks.push(DISPUTE.test(clean) ? { type: "dispute", text: disputed(clean) } : { type: "text", text: clean });
  };
  pieces.forEach((piece, i) => {
    if (i % 2 === 0) {
      if (i === 0) piece.split(/\n{2,}/).forEach(push);
      return;
    }
    const ref = known(piece);
    const following = pieces[i + 1] ?? "";
    const paragraphs = following.split(/\n[ \t]*\n/).map((p) => p.trim()).filter(Boolean);
    // La nota va pegada a la referencia. Entre dos pasajes también vale con una línea en blanco.
    const attached = !/^[ \t]*\n[ \t]*\n/.test(following) || (paragraphs.length === 1 && i + 2 < pieces.length);
    let [note, after] = attached ? [paragraphs[0] ?? "", paragraphs.slice(1)] : ["", paragraphs];
    if (DISPUTE.test(note)) [note, after] = ["", [note, ...after]];
    if (getPassage(ref).length) {
      const open = blocks.at(-1);
      if (open?.type === "thread") open.links.push({ ref, note });
      else blocks.push({ type: "thread", links: [{ ref, note }] });
    } else push(note);
    after.forEach(push);
  });
  return blocks;
}

export const spokenLinks = (links: Link[]) => links.map((l) => `${spokenRef(l.ref)}. ${passageText(l.ref)} ${l.note}`).join("\n");

/** Una respuesta de la IA, como se lee en voz alta: con sus versículos enteros. */
export const spokenAnswer = (content: string) => parseThread(content)
  .map((b) => (b.type === "thread" ? spokenLinks(b.links) : b.type === "dispute" ? `Dónde no hay acuerdo. ${b.text}` : b.text)).join("\n");
