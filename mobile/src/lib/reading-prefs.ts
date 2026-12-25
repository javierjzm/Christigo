import { createStore, PHONE, useStore } from "./local";

/** "size" multiplica la letra de toda la app, además del ajuste del teléfono. "rate" es la velocidad de la voz. */
type Prefs = { size: number; rate: number };
const prefs = createStore<Prefs>(`${PHONE}lectura`, { size: 1, rate: 1 });

export const SIZES = [{ value: 1, label: "Normal" }, { value: 1.15, label: "Grande" }, { value: 1.35, label: "Muy grande" }];
export const RATES = [{ value: 0.8, label: "Pausada" }, { value: 1, label: "Normal" }, { value: 1.2, label: "Rápida" }];
export const useReadingPrefs = () => useStore(prefs);
/** Lo guardado por versiones anteriores no traía tamaño. */
export const useTextSize = () => useStore(prefs).size ?? 1;
export const setReadingPrefs = (change: Partial<Prefs>) => prefs.set({ ...prefs.get(), ...change });
