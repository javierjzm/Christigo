import { addDays, daysBetween } from "./dates";
import { createStore, PHONE, useStore } from "./local";

/** La pantalla de los planes sale una vez, al acabar el quiz, y se va cuando la persona decide. */
const pending = createStore("verso.oferta", false);
export const useOffer = () => useStore(pending);
export const setOffer = pending.set;

export type Interval = "month" | "year";
/** Lo que cuesta. En iPhone lo dice Apple, en la moneda de cada país. */
export type Prices = Record<Interval, { text: string; amount: number }> & { currency: string };
const prices = createStore<Prices>(`${PHONE}precios`, { currency: "EUR", month: { text: "9,99\u00a0€", amount: 9.99 }, year: { text: "59,99\u00a0€", amount: 59.99 } });
export const setPrices = prices.set;

/** Los precios, escritos. "yearly" explica el anual: el total que se cobra y a cuánto sale el mes. */
export function priceTexts({ currency, month, year }: Prices = prices.get()) {
  const each = Math.round((year.amount / 12) * 100) / 100;
  const text = new Intl.NumberFormat("es", { style: "currency", currency, minimumFractionDigits: Number.isInteger(each) ? 0 : 2, maximumFractionDigits: 2 }).format(each);
  const half = Math.abs(each / month.amount - 0.5) < 0.01;
  return {
    month: `${month.text} al\u00a0mes`,
    year: `${year.text} al\u00a0año`,
    yearly: `Un pago al año. Sale a ${text} al\u00a0mes${half ? ", la mitad" : ""}.`,
  };
}
export const usePrices = () => priceTexts(useStore(prices));
/** Plan marcado. Se recuerda mientras se crea la cuenta, que vuelve a montar la pantalla. */
const plan = createStore<Interval>("verso.plan", "month");
export const usePlan = () => useStore(plan);
export const setPlan = plan.set;

/** Desde qué día se aceptan avisos con ofertas, o null. Apagado hasta que la persona lo enciende. */
const accepted = createStore<string | null>("verso.ofertas", null);
export const useOffersSince = () => useStore(accepted);
export const setOffersSince = accepted.set;

/** Un aviso con la oferta. "about" es lo que explica la próxima lectura. */
export type OfferNotice = { date: string; about?: string };
const WEEK = 7;
/** Uno cada siete días, contados desde que se aceptan: volver a programarlos no los junta. */
export function planOffers(today: string, days: number, since: string | null, about: (string | undefined)[]): OfferNotice[] {
  if (!since) return [];
  return Array.from({ length: days }, (_, i) => addDays(today, i))
    .filter((date) => daysBetween(since, date) > 0 && daysBetween(since, date) % WEEK === 0)
    .map((date, i) => ({ date, about: about[i] }));
}

/** El título dice que es una oferta. Lo que se lee solo sale si se ha dejado enseñar con el teléfono bloqueado. */
export const offerText = (about: string | undefined, show: boolean, price = priceTexts()) => ({
  title: "Oferta de Christigo Premium",
  body: `${show && about ? `${about}: tu próxima lectura, explicada.` : "Cada lectura con su explicación, y todo en voz alta."} ${price.month} o ${price.year}.`,
});

/** Lo que dice la invitación del día. "count" y "stage" cuentan ya la lectura de hoy. */
export function momentOf({ count, stage }: { count: number; stage?: { name: string; days: number } }) {
  if (count === WEEK) return `Con la de hoy llevas ${WEEK} lecturas. Con Premium, las ${WEEK} tienen su explicación y puedes volver a ellas.`;
  if (stage && stage.days > 1) return `Con la de hoy terminas «${stage.name}», ${stage.days} lecturas. Con Premium, las ${stage.days} tienen su explicación y puedes volver a ellas.`;
  return "Cada día tienes la explicación de lo que has leído, puedes escucharlo todo y preguntar lo que no entiendas.";
}

/** La primera frase de una explicación. */
export const opening = (text: string) => /^.*?[.?!]»?(?= |$)/.exec(text)?.[0] ?? text;
