import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/** Dato que vive en el teléfono, con copia en memoria para leerlo al momento. */
type Store<T> = { get: () => T; set: (value: T) => void; subscribe: (l: () => void) => () => void; load: () => Promise<void>; reset: () => void };
const all: Pick<Store<unknown>, "load" | "reset">[] = [];
/** Lo que es del teléfono y no de la cuenta: sigue ahí al cerrar sesión. */
export const PHONE = "verso.telefono.";
const isKept = (key: string) => key.startsWith(PHONE);
/** Un almacén creado después de abrir la app se lee al crearlo. */
let opened = false;

export function createStore<T>(key: string, initial: T): Store<T> {
  let value = initial;
  let touched = false;
  const listeners = new Set<() => void>();
  const put = (next: T) => { value = next; listeners.forEach((l) => l()); };
  const store: Store<T> = {
    get: () => value,
    set: (next) => { touched = true; put(next); void AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {}); },
    subscribe: (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    load: async () => {
      const raw = await AsyncStorage.getItem(key).catch(() => null);
      try { if (raw && !touched) put(JSON.parse(raw) as T); } catch { /* Si está dañado se empieza de cero. */ }
    },
    reset: () => { if (!isKept(key)) put(initial); },
  };
  all.push(store);
  if (opened) void store.load();
  return store;
}

export const useStore = <T,>(store: Store<T>) => useSyncExternalStore(store.subscribe, store.get, store.get);
export const loadStores = () => { opened = true; return Promise.all(all.map((s) => s.load())); };
/** Quita lo que es de la cuenta. */
export async function clearStores() {
  all.forEach((s) => s.reset());
  await AsyncStorage.multiRemove((await AsyncStorage.getAllKeys()).filter((key) => !isKept(key)));
}

/** Partes de historias y capítulos terminados en este teléfono, como "jonas/1" o "GEN 3". */
const readParts = createStore<string[]>("verso.leidos", []);
export const useReadParts = () => useStore(readParts);
export const markPart = (key: string) => { if (!readParts.get().includes(key)) readParts.set([...readParts.get(), key]); };
