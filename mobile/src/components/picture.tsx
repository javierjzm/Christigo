import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View, type DimensionValue, type ImageStyle, type StyleProp } from "react-native";
import { ART, type ArtId } from "@/lib/art";
import { ART_IMAGES } from "@/lib/art-images";

/** Cuadro recortado por donde importa. Es decorativo: el texto de al lado dice lo necesario. */
export function Picture({ art, style }: { art: ArtId; style?: StyleProp<ImageStyle> }) {
  const [left, top] = ART[art].focus;
  return (
    <Image source={ART_IMAGES[art]} style={style ?? StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ left: `${left}%`, top: `${top}%` }}
      transition={120} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" alt="" />
  );
}

/** Cuadro redondo, para cabeceras y para el hilo. */
export const Medal = ({ art, size }: { art: ArtId; size: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden" }}><Picture art={art} /></View>
);

/** Sombra para que el texto blanco se lea sobre cualquier cuadro. */
export const Shade = ({ height = "60%", strength = 0.85 }: { height?: DimensionValue; strength?: number }) => (
  <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0)", `rgba(0,0,0,${strength})`]} style={[styles.shade, { height }]} />
);

const styles = StyleSheet.create({ shade: { position: "absolute", left: 0, right: 0, bottom: 0 } });
