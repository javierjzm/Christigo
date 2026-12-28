import { Image } from "expo-image";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { ART_IMAGES } from "@/lib/art-images";
import { piecesOf, type Canvas } from "@/lib/paint";
import { PAINT_IMAGES } from "@/lib/paint-images";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

type Props = {
  canvas: Canvas;
  /** Alto máximo. El ancho sale de la forma del cuadro, sin pasar de "width". */
  height: number;
  width?: number;
  /** El último trozo aparece poco a poco. */
  fresh?: boolean;
  /** Deja ver, muy claro, el trozo que toca. */
  hint?: boolean;
  /** Cuadrado y recortado, para la lista. */
  square?: boolean;
};

const Layer = ({ source }: { source: number }) => <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" alt="" />;

/** El dibujo a lápiz de una etapa y, encima, los trozos que ya tienen color. */
export function Painting({ canvas, height, width, fresh = false, hint = false, square = false }: Props) {
  const theme = useTheme();
  const room = Math.min(useWindowDimensions().width, MAX_WIDTH) - GUTTER * 2;
  const wide = square ? height : Math.min(width ?? room, height * canvas.ratio);
  const { sketch, parts } = PAINT_IMAGES[canvas.stage];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Cuadro «${canvas.title}», de ${canvas.credit}. ${piecesOf(canvas)}.`}
      style={[styles.paper, { width: wide, height: square ? height : wide / canvas.ratio, borderColor: theme.edge }]}>
      {canvas.whole && !fresh ? <Layer source={ART_IMAGES[canvas.art]} /> : (
        <>
          <Layer source={sketch} />
          {parts.slice(0, canvas.made).map((part, i) => fresh && i === canvas.made - 1 ? (
            // Con "reducir movimiento" en el teléfono, sale ya pintado.
            <Animated.View key={part} entering={FadeIn.delay(500).duration(1800).reduceMotion(ReduceMotion.System)} style={StyleSheet.absoluteFill}><Layer source={part} /></Animated.View>
          ) : <Layer key={part} source={part} />)}
          {hint && !canvas.whole && <View style={[StyleSheet.absoluteFill, styles.hint]}><Layer source={parts[canvas.made]} /></View>}
        </>
      )}
    </View>
  );
}

/** Los trozos del cuadro, uno por día. Siempre va junto a un texto que dice lo mismo. */
export function Pieces({ canvas }: { canvas: Canvas }) {
  const theme = useTheme();
  return (
    <View style={styles.pieces} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: canvas.all }, (_, i) => (
        <View key={i} style={[styles.piece, { borderColor: i <= canvas.made ? theme.ring : theme.edge }, i < canvas.made && { backgroundColor: theme.ring }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // El papel es blanco también de noche.
  paper: { overflow: "hidden", borderRadius: 8, borderWidth: 1, backgroundColor: "#ffffff", alignSelf: "center" },
  hint: { opacity: 0.3 },
  pieces: { flexDirection: "row", gap: 6 },
  piece: { flex: 1, height: 12, borderRadius: 6, borderWidth: 2 },
});
