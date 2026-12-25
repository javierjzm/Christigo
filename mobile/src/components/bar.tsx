import { StyleSheet, View } from "react-native";
import { useTheme } from "@/theme";

/** Avance, de 0 a 1. Siempre va junto a un texto que dice lo mismo. */
export function Bar({ value, thin = false }: { value: number; thin?: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.bar, thin && styles.thin, { backgroundColor: theme.line }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.done, { width: `${Math.min(1, Math.max(0, value)) * 100}%`, backgroundColor: theme.ring }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 10, borderRadius: 5, overflow: "hidden" },
  thin: { height: 6, borderRadius: 3 },
  done: { height: "100%", borderRadius: 5 },
});
