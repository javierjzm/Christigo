import { router } from "expo-router";
import type { StyleProp, ViewStyle } from "react-native";
import { usePremium } from "@/lib/queries";
import { useVoice } from "@/lib/use-voice";
import { Button } from "./button";

type Props = {
  text: string;
  /** Qué se va a oír, para el lector de pantalla. */
  what?: string;
  /** Al terminar, para pasar de página. */
  onEnd?: () => void;
  /** En gris, donde un botón negro se confundiría con lo que ha escrito la persona. */
  soft?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** El botón de escuchar, igual en toda la app. Es de Premium: sin plan lleva candado y abre los planes. */
export function Listen({ text, what, onEnd, soft = false, style }: Props) {
  const premium = usePremium();
  const voice = useVoice(text, onEnd);
  const word = voice.talking ? "Parar" : "Escuchar";
  return (
    <Button
      small kind={soft ? "soft" : "strong"} style={style} icon={!premium ? "lock" : voice.talking ? "stop" : "voice"}
      accessibilityLabel={premium ? [word, what].filter(Boolean).join(" ") : "Escuchar, con Premium"}
      onPress={premium ? voice.toggle : () => router.push("/premium")}
    >{word}</Button>
  );
}
