import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { ART, type ArtId } from "@/lib/art";
import { ART_IMAGES } from "@/lib/art-images";
import type { Shot } from "@/lib/story";
import { OVER } from "@/theme";

/** Fondo de una historia: el cuadro encuadrado, que se desplaza mientras se lee. */
export function Scene({ shot, progress, still }: { shot: Shot; progress: SharedValue<number>; still: boolean }) {
  return (
    <View pointerEvents="none" style={styles.fill}>
      <Animated.View key={shot[0]} entering={FadeIn.duration(350)} exiting={FadeOut.duration(350)} style={StyleSheet.absoluteFill}>
        <Canvas art={shot[0]} x={shot[1]} y={shot[2]} zoom={shot[3]} progress={progress} still={still} />
      </Animated.View>
      <LinearGradient colors={["rgba(0,0,0,0.7)", "rgba(0,0,0,0)"]} style={styles.top} />
      <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.8)"]} style={styles.bottom} />
    </View>
  );
}

type Props = { art: ArtId; x: number; y: number; zoom: number; progress: SharedValue<number>; still: boolean };

function Canvas({ art, x, y, zoom, progress, still }: Props) {
  const screen = useWindowDimensions();
  const ratio = ART[art].width / ART[art].height;
  const width = Math.max(screen.width, screen.height * ratio);
  const height = Math.max(screen.height, screen.width / ratio);
  // Los cuadros apaisados no caben en vertical: se recorren mientras se lee.
  const travel = still || ratio <= 1 ? 0 : 26;
  const spareX = width - screen.width;
  const spareY = height - screen.height;
  const cx = useSharedValue(x);
  const cy = useSharedValue(y);
  const scale = useSharedValue(zoom);
  useEffect(() => {
    const move = { duration: still ? 0 : 1100, easing: Easing.bezier(0.3, 0, 0.1, 1) };
    cx.set(withTiming(x, move));
    cy.set(withTiming(y, move));
    scale.set(withTiming(zoom, move));
  }, [x, y, zoom, still, cx, cy, scale]);
  // La vuelta al principio de cada versículo se suaviza para que el cuadro no salte.
  const pan = useDerivedValue(() => withTiming(progress.get(), { duration: 450, easing: Easing.linear }));
  const style = useAnimatedStyle(() => {
    const px = Math.min(100, Math.max(0, cx.get() + (pan.get() - 0.5) * travel)) / 100;
    const py = cy.get() / 100;
    const s = scale.get();
    // Se recorta por el punto que se mira y se aumenta alrededor de él, sin enseñar el borde. El
    // sistema aumenta desde el centro del cuadro, así que hay que compensarlo.
    const translateX = -spareX * px * s + (screen.width * (cx.get() / 100) - width / 2) * (1 - s);
    const translateY = -spareY * py * s + (screen.height * py - height / 2) * (1 - s);
    return { transform: [{ translateX }, { translateY }, { scale: s }] };
  });
  return (
    <Animated.View style={[{ width, height }, style]}>
      <Image source={ART_IMAGES[art]} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} alt="" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, overflow: "hidden", backgroundColor: OVER.black },
  top: { position: "absolute", top: 0, left: 0, right: 0, height: "20%" },
  bottom: { position: "absolute", bottom: 0, left: 0, right: 0, height: "36%" },
});
