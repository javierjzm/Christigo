import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useIsFocused } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, useWindowDimensions, View, type TextInstance } from "react-native";
import type { ArtId } from "@/lib/art";
import { GUTTER, MAX_WIDTH, OVER } from "@/theme";
import { Picture, Shade } from "./picture";
import { Txt } from "./text";

/** Cabecera de un libro o un perfil: el cuadro hasta el borde y el nombre encima. "low" deja sitio a lo que va debajo. */
export function Hero({ art, title, text, titleRef, low = false }: { art: ArtId; title: string; text?: string; titleRef?: Ref<TextInstance>; low?: boolean }) {
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  return (
    <View style={[styles.hero, { minHeight: low ? Math.min(260, height * 0.27) : Math.min(400, height * 0.42) }]}>
      {focused && <StatusBar style="light" />}
      <Picture art={art} />
      <LinearGradient colors={["rgba(0,0,0,0.55)", "rgba(0,0,0,0)"]} style={styles.top} />
      <Shade height="70%" />
      <View style={[styles.words, low && styles.close]}>
        <Txt ref={titleRef} variant="display" color={OVER.ink}>{title}</Txt>
        {text && <Txt color={OVER.ink}>{text}</Txt>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { justifyContent: "flex-end", overflow: "hidden", backgroundColor: OVER.onLabel },
  top: { position: "absolute", top: 0, left: 0, right: 0, height: 120 },
  words: { padding: GUTTER, paddingTop: 130, gap: 4, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  close: { paddingTop: 84, paddingBottom: 14 },
});
