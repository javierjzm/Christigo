import { StyleSheet, View } from "react-native";
import { useTheme } from "@/theme";
import { Txt } from "./text";

/** Distintivo de lo que es de pago: tinta con un punto rojo. "on" es para ponerlo sobre un fondo de tinta. */
export function Badge({ text, on = false }: { text: string; on?: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: on ? theme.page : theme.ink }]}>
      <View style={[styles.dot, { backgroundColor: on === (theme.scheme === "light") ? theme.red : "#ff7257" }]} />
      <Txt variant="strong" color={on ? theme.ink : theme.page} style={styles.text}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 13, paddingHorizontal: 11, paddingVertical: 3, marginTop: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { fontSize: 17, lineHeight: 22, flexShrink: 1 },
});
