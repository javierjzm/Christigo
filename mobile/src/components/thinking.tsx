import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { GUTTER, useTheme } from "@/theme";

/** Espera de la primera palabra. */
export const Thinking = () => (
  <View style={styles.wrap} accessible accessibilityLabel="Preparando la respuesta" accessibilityLiveRegion="polite">
    {[0, 1, 2].map((i) => <Dot key={i} delay={i * 140} />)}
  </View>
);

function Dot({ delay }: { delay: number }) {
  const theme = useTheme();
  const still = useReducedMotion();
  const up = useSharedValue(0);
  useEffect(() => {
    if (!still) up.set(withDelay(delay, withRepeat(withSequence(withTiming(-7, { duration: 260 }), withTiming(0, { duration: 260 }), withTiming(0, { duration: 380 })), -1)));
  }, [delay, still, up]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: up.get() }] }));
  return <Animated.View style={[styles.dot, { backgroundColor: theme.ring }, move]} />;
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", gap: 6, paddingHorizontal: GUTTER, paddingVertical: 10, alignSelf: "flex-start" },
  dot: { width: 9, height: 9, borderRadius: 5 },
});
