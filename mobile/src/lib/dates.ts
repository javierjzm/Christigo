const pad = (n: number) => String(n).padStart(2, "0");

/** Fecha local del teléfono como "AAAA-MM-DD". */
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const parse = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
};
export const addDays = (iso: string, days: number) => {
  const d = parse(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d);
};
/** Días de una fecha a otra. Redondea: al cambiar la hora, un día no dura 24. */
export const daysBetween = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);

/** "jueves 24 de diciembre" */
export function longDate(iso: string) {
  const d = parse(iso);
  return `${DAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
}
/** "24 de diciembre de 2026" */
export function fullDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;
}
export const weekday = (iso: string) => DAYS[parse(iso).getDay()];

/** "hoy", "ayer" o "12 de mayo" */
export function relativeDay(iso: string) {
  const d = new Date(iso);
  const days = daysBetween(isoDate(d), isoDate());
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  return `${d.getDate()} de ${MONTHS[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? "" : ` de ${d.getFullYear()}`}`;
}
