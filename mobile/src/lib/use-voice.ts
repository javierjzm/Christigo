import * as Speech from "expo-speech";
import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { say } from "@/components/toast";
import { useReadingPrefs } from "./reading-prefs";

/** Lee en voz alta lo que hay en pantalla. Al pasar de página sigue con la nueva, pero no la pasa sola. */
export function useVoice(text: string) {
  const { rate } = useReadingPrefs();
  const focused = useIsFocused();
  const [on, setOn] = useState(false);
  /** Lo último que se ha leído hasta el final. */
  const [heard, setHeard] = useState("");
  const talking = on && heard !== text;
  useEffect(() => {
    if (!talking || !focused) return;
    let current = true;
    Speech.speak(text, {
      language: "es-ES", rate,
      onDone: () => { if (current) setHeard(text); },
      onError: () => { if (current) { setOn(false); say("Este teléfono no puede leerlo en voz alta."); } },
    });
    return () => { current = false; void Speech.stop(); };
  }, [talking, focused, text, rate]);
  return {
    talking,
    toggle: () => {
      setHeard("");
      setOn(!talking);
      if (!talking && Platform.OS === "ios") say("Si no se oye, quita el modo silencio");
    },
  };
}
