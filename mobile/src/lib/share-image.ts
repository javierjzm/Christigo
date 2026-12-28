import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import type { ViewInstance } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";
import { say } from "@/components/toast";

/** Convierte en imagen lo que se ve y abre el menú del sistema, que también deja guardarla. */
export function useShareImage() {
  const view = useRef<ViewInstance>(null);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    try {
      const uri = await captureRef(view, { format: "png", result: "tmpfile" });
      await Sharing.shareAsync(uri, { mimeType: "image/png", UTI: "public.png", dialogTitle: "Compartir" });
      releaseCapture(uri);
    } catch {
      say("No se ha podido preparar la imagen. Prueba otra vez.");
    }
    setBusy(false);
  };
  return { view, busy, send };
}
