import { createStore, PHONE, useStore } from "./local";

/** Cómo avanza una historia. "rate" es la velocidad de la voz. */
type Prefs = { auto: boolean; rate: number };
const prefs = createStore<Prefs>(`${PHONE}lectura`, { auto: true, rate: 1 });

export const RATES = [{ value: 0.8, label: "Pausada" }, { value: 1, label: "Normal" }, { value: 1.2, label: "Rápida" }];
export const useReadingPrefs = () => useStore(prefs);
export const setReadingPrefs = (change: Partial<Prefs>) => prefs.set({ ...prefs.get(), ...change });
