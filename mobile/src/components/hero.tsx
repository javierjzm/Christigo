import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useIsFocused } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, useWindowDimensions, View, type TextInstance } from "react-native";
import type { ArtId } from "@/lib/art";
import { GUTTER, MAX_WIDTH, OVER } from "@/theme";
import { Picture } from "./picture";
import { Txt } from "./text";

/** Cabecera de un libro o una etapa: el cuadro hasta el borde y el nombre debajo, sobre fondo liso. "low" deja sitio a lo que va detrás. */
export function Hero({ art, title, text, titleRef, low = false }: { art: ArtId; title: string; text?: string; titleRef?: Ref<TextInstance>; low?: boolean }) {
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  return (
    <View>
      {focused && <StatusBar style="light" />}
      <View style={[styles.art, { height: Math.max(130, Math.min(low ? 200 : 300, height * (low ? 0.22 : 0.32))) }]}>
        <Picture art={art} />
        <LinearGradient colors={["rgba(0,0,0,0.72)", "rgba(0,0,0,0)"]} style={styles.top} />
      </View>
      <View style={styles.words}>
        <Txt ref={titleRef} variant="display">{title}</Txt>
        {text && <Txt>{text}</Txt>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { overflow: "hidden", backgroundColor: OVER.onLabel },
  top: { position: "absolute", top: 0, left: 0, right: 0, height: 120 },
  words: { paddingHorizontal: GUTTER, paddingTop: 18, gap: 6, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
