import { useSyncExternalStore, type RefObject } from "react";
import { AccessibilityInfo, Platform, useWindowDimensions } from "react-native";
import { useTextSize } from "./reading-prefs";

type Event = "screenReaderChanged" | "darkerSystemColorsChanged" | "highTextContrastChanged";

/** Ajuste del sistema que puede cambiar con la app abierta. */
function systemFlag(event: Event, read: () => Promise<boolean>) {
  let value = false;
  const listeners = new Set<() => void>();
  const set = (next: boolean) => { if (next !== value) { value = next; listeners.forEach((l) => l()); } };
  // La vista previa del navegador no sabe si hay lector de pantalla y contesta siempre que sí.
  if (Platform.OS !== "web") {
    void read().then(set).catch(() => {});
    AccessibilityInfo.addEventListener(event, set);
  }
  return { get: () => value, subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; } };
}

const reader = systemFlag("screenReaderChanged", () => AccessibilityInfo.isScreenReaderEnabled());
const contrast = Platform.OS === "ios"
  ? systemFlag("darkerSystemColorsChanged", () => AccessibilityInfo.isDarkerSystemColorsEnabled())
  : systemFlag("highTextContrastChanged", () => AccessibilityInfo.isHighTextContrastEnabled());

/** VoiceOver o TalkBack encendido. */
export const useScreenReader = () => useSyncExternalStore(reader.subscribe, reader.get, reader.get);
/** "Aumentar contraste" en iOS y "Texto de alto contraste" en Android. */
export const useMoreContrast = () => useSyncExternalStore(contrast.subscribe, contrast.get, contrast.get);
/** Cuánto crece la letra en total: el ajuste del teléfono por el de la app. */
export const useScale = () => useWindowDimensions().fontScale * useTextSize();
/** Con letra grande, lo que iba en dos columnas pasa a una. */
export const useBigText = () => useScale() >= 1.35;

/** Lee un cambio que no tiene el foco. No hace nada sin lector de pantalla. */
export const announce = (text: string) => { if (reader.get()) AccessibilityInfo.announceForAccessibility(text); };

/** Lleva el lector de pantalla a un elemento cuando la pantalla cambia sin navegar. */
export function focusOn(ref: RefObject<unknown>) {
  if (!reader.get()) return;
  // Se espera a que termine la transición: antes, el sistema aún no conoce el elemento.
  setTimeout(() => {
    if (ref.current) AccessibilityInfo.sendAccessibilityEvent(ref.current as Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0], "focus");
  }, 400);
}
