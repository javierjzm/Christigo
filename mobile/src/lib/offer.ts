import { createStore, useStore } from "./local";

/** La pantalla de los planes sale una vez, al acabar el quiz, y se va cuando la persona decide. */
const pending = createStore("verso.oferta", false);
export const useOffer = () => useStore(pending);
export const setOffer = pending.set;

export type Interval = "month" | "year";
export const PRICE: Record<Interval, string> = { month: "9,99 € al mes", year: "59,99 € al año" };
/** Plan marcado. Se recuerda mientras se crea la cuenta, que vuelve a montar la pantalla. */
const plan = createStore<Interval>("verso.plan", "month");
export const usePlan = () => useStore(plan);
export const setPlan = plan.set;
