import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

/** Avance de la historia: un tramo por página o, si hay muchas, una sola barra. */
export function Segments({ count, index, progress }: { count: number; index: number; progress: SharedValue<number> }) {
  const single = count > 36;
  const total = single ? 1 : count;
  const now = single ? 0 : index;
  const bar = useAnimatedStyle(() => ({ width: `${(single ? (index + progress.get()) / count : progress.get()) * 100}%` }));
  return (
    <View style={[styles.row, { gap: count > 20 ? 2 : 3 }]} accessible accessibilityRole="progressbar" accessibilityLabel={`Página ${index + 1} de ${count}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={styles.segment}>
          {i < now && <View style={styles.done} />}
          {i === now && <Animated.View style={[styles.done, bar]} />}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", paddingHorizontal: 10 },
  segment: { flex: 1, height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.42)", overflow: "hidden" },
  done: { height: 3, width: "100%", backgroundColor: "#fff" },
});
