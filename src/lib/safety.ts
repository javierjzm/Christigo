import { BOOKS } from "@/content/books";
import { inDanger, plain } from "@/content/danger";

export { inDanger };

/** Lo que nunca se recuerda: violencia, salud y vida sexual. Prefiere perder un recuerdo a guardar uno de estos. */
const PRIVATE = [
  /quitarte|matarte|hacerte dano|te haces dano|cortarte|(quieres|querias|querido) morir|no quer(ias|er)? vivir|no quieres vivir|sin ganas de vivir/,
  /violen|maltrat|agre(dir|sion|dio)|abus[oa]|acoso|amenaz|denuncia|carcel|delito/,
  /diagnos|enferm|depres|ansiedad|ansios|bipolar|esquizo|autis|\btdah\b|trastorno|cancer|tumor|\bvih\b|\bsida\b|demencia|alzheimer|epilep|diabet|anorex|bulim|adicci|adict|alcohol|droga|medic(o|a|os|as|acion|amento|amentos)\b|psiqui|psicolog|terap|tratamiento|pastilla|hospital|operaci|cirug|quimio|discapac|minusval/,
  /sexo|sexual|homosex|\bgay\b|lesbian|bisex|transex|transgen|orgasm|masturb|pornog|virginidad|infidel|amante\b/,
  /embaraz|abort|fertil|infertil/,
];

/** Palabras con mayúscula que no señalan a nadie. */
const KNOWN = new Set([
  "biblia", "dios", "jesus", "jesucristo", "cristo", "senor", "espiritu", "santo", "jehova", "evangelio", "evangelios",
  "antiguo", "nuevo", "testamento", "padrenuestro", "iglesia", "navidad", "semana", "santa", "pascua", "cuaresma", "adviento", "christigo",
]);
/** Nombres de la Biblia: también pueden ser los de un familiar, así que solo valen si se habla de leer y no de gente cercana. */
const BIBLICAL = new Set([
  ...Object.values(BOOKS).flatMap((name) => plain(name).split(/[^a-z]+/)),
  "moises", "abraham", "jacob", "jose", "david", "pablo", "pedro", "maria", "noe", "salomon", "elias", "adan", "eva",
]);
const READING = /\b(historia|historias|libro|libros|carta|cartas|evangelios?|relatos?|personajes?|lees|leer|leyendo|capitulos?|pasajes?)\b/;
const PEOPLE = /\b(hij[oa]s?|marido|mujer|espos[oa]|novi[oa]|pareja|padres?|madre|herman[oa]s?|amig[oa]s?|jef[ea]|companer[oa]s?|vecin[oa]s?|niet[oa]s?|abuel[oa]s?|ti[oa]s?|prim[oa]s?|sobrin[oa]s?|suegr[oa]s?|con)\b/;

/** Una palabra con mayúscula que no abre la frase puede ser el nombre de alguien. */
function hasName(text: string) {
  const words = plain(text);
  const aboutReading = READING.test(words) && !PEOPLE.test(words);
  return [...text.matchAll(/(?<!\p{L})\p{Lu}\p{L}*/gu)].some((m) => {
    const before = text.slice(0, m.index).trimEnd();
    if (!before || /[.!?¡¿…]$/.test(before)) return false;
    const word = plain(m[0]);
    return !KNOWN.has(word) && !(aboutReading && BIBLICAL.has(word));
  });
}

export const canRemember = (text: string) =>
  !inDanger(text) && !PRIVATE.some((rule) => rule.test(plain(text))) && !hasName(text);
