import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View, type DimensionValue, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";
import { ART, type ArtId } from "@/lib/art";
import { ART_IMAGES } from "@/lib/art-images";
import type { Shot } from "@/lib/shots";
import { OVER } from "@/theme";

/** Cuadro recortado por donde importa. Es decorativo: el texto de al lado dice lo necesario. */
export function Picture({ art, style, at = ART[art].focus }: { art: ArtId; style?: StyleProp<ImageStyle>; at?: [number, number] }) {
  return (
    <Image source={ART_IMAGES[art]} style={style ?? StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ left: `${at[0]}%`, top: `${at[1]}%` }}
      transition={120} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" alt="" />
  );
}

/** Encuadre de una escena: el punto que se mira y cuánto se acerca. */
export const Framed = ({ shot: [art, x, y, zoom], style }: { shot: Shot; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.framed, style]}>
    <Picture art={art} at={[x, y]} style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }], transformOrigin: `${x}% ${y}%` }]} />
  </View>
);

/** Cuadro redondo, para listas y para el hilo. */
export const Medal = ({ art, size }: { art: ArtId; size: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden" }}><Picture art={art} /></View>
);

/** Sombra para que el texto blanco se lea sobre cualquier cuadro. */
export const Shade = ({ height = "60%", strength = 0.85 }: { height?: DimensionValue; strength?: number }) => (
  <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0)", `rgba(0,0,0,${strength})`]} style={[styles.shade, { height }]} />
);

const styles = StyleSheet.create({
  shade: { position: "absolute", left: 0, right: 0, bottom: 0 },
  framed: { overflow: "hidden", backgroundColor: OVER.onLabel },
});
