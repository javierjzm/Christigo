import { Pressable, StyleSheet, View } from "react-native";
import { setReadingPrefs, SIZES, useTextSize } from "@/lib/reading-prefs";
import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { Txt } from "./text";

/** Tamaño de letra de toda la app. Cada opción se enseña a su tamaño. */
export function SizePicker() {
  const theme = useTheme();
  const size = useTextSize();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Tamaño de letra" style={styles.list}>
      {SIZES.map(({ value, label }) => {
        const on = size === value;
        return (
          <Pressable key={value} accessibilityRole="radio" aria-checked={on} accessibilityLabel={label} onPress={() => setReadingPrefs({ size: value })}
            style={[styles.option, { borderColor: on ? theme.ink : theme.ringDone }]}>
            <View style={styles.words}>
              <Txt variant="strong" size={value}>{label}</Txt>
              <Txt size={value}>Jehová es mi pastor; nada me faltará.</Txt>
            </View>
            <View style={[styles.dot, { borderColor: on ? theme.ink : theme.muted, backgroundColor: on ? theme.ink : "transparent" }]}>{on && <Icon name="check" color={theme.page} size={16} />}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  option: { borderWidth: 2, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 13, flexDirection: "row", alignItems: "center", gap: 12 },
  words: { flex: 1, gap: 2 },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: "center", justifyContent: "center" },
});
