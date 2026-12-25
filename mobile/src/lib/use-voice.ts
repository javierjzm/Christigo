import * as Speech from "expo-speech";
import { useIsFocused } from "expo-router";
import { useEffect, useEffectEvent, useId, useState, useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { say } from "@/components/toast";
import { usePremium } from "./queries";
import { useReadingPrefs } from "./reading-prefs";
import { bestVoice, speechParts } from "./voices";

/** Solo suena una cosa a la vez: quién tiene la voz ahora. */
let owner: string | null = null;
const listeners = new Set<() => void>();
const give = (next: string | null) => { owner = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/**
 * Lee un texto en voz alta. Escuchar es de Premium. Si al acabar "onEnd" cambia el texto, como al pasar de página,
 * sigue con el nuevo.
 */
export function useVoice(text: string, onEnd?: () => void) {
  const id = useId();
  const { rate } = useReadingPrefs();
  const premium = usePremium();
  const focused = useIsFocused();
  const mine = useSyncExternalStore(subscribe, () => owner === id, () => false);
  /** Lo último que se ha leído hasta el final. */
  const [heard, setHeard] = useState("");
  const talking = mine && premium && text !== "" && heard !== text;
  const ended = useEffectEvent(() => { setHeard(text); onEnd?.(); });

  useEffect(() => {
    if (!talking || !focused) return;
    let current = true;
    void Speech.getAvailableVoicesAsync().catch(() => []).then((voices) => {
      if (!current) return;
      const parts = speechParts(text);
      parts.forEach((part, i) => Speech.speak(part, {
        language: "es-ES", voice: bestVoice(voices), rate,
        onDone: () => { if (current && i === parts.length - 1) ended(); },
        onError: () => { if (current) { give(null); say("No ha sonado. Comprueba en los ajustes del teléfono que tienes una voz en español."); } },
      }));
    });
    return () => { current = false; void Speech.stop(); };
  }, [talking, focused, text, rate]);
  useEffect(() => () => { if (owner === id) give(null); }, [id]);

  return {
    talking,
    toggle: () => {
      setHeard("");
      give(talking ? null : id);
      if (!talking && Platform.OS === "ios") say("Si no se oye, quita el modo silencio");
    },
  };
}
