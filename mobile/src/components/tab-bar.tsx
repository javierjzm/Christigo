import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from "expo-router/ui";
import type { Ref } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type ViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTextSize } from "@/lib/reading-prefs";
import { fonts, useTheme } from "@/theme";
import { Icon, type IconName } from "./icon";

/** Lo que sobresale el botón de Preguntar. Quien pone algo al final de su pantalla deja este hueco. */
export const RISE = 36;
const CIRCLE = 64;
const HALO = 6;

/** Las cinco pestañas. Preguntar, en el centro y más grande: es lo principal de la app. */
export function TabBar() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      {/* La franja del botón que sobresale deja pasar los toques a los lados. */}
      <TabList accessibilityRole="tablist" pointerEvents="box-none" style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <View pointerEvents="none" style={[styles.plate, { backgroundColor: theme.page, borderColor: theme.line }]} />
        <TabTrigger name="hoy" href="/hoy" asChild><Tab label="Hoy" icon="today" on="todayOn" /></TabTrigger>
        <TabTrigger name="viaje" href="/viaje" asChild><Tab label="Viaje" icon="map" on="mapOn" /></TabTrigger>
        <TabTrigger name="hablar" href="/hablar" asChild><Center label="Preguntar" /></TabTrigger>
        <TabTrigger name="biblia" href="/biblia" asChild><Tab label="Biblia" icon="book" on="bookOn" /></TabTrigger>
        <TabTrigger name="tu" href="/tu" asChild><Tab label="Tú" icon="person" on="personOn" /></TabTrigger>
      </TabList>
    </Tabs>
  );
}

/** La palabra crece poco para que quepan las cinco. Con letra muy grande, iPhone la enseña en grande al mantener pulsado. */
function useLabel() {
  const size = useTextSize();
  const narrow = useWindowDimensions().width < 350;
  return { fontSize: (narrow ? 12.5 : 14) * Math.min(size, 1.1), maxFontSizeMultiplier: 1.1, numberOfLines: 1 } as const;
}

const spoken = (label: string, focused?: boolean) => ({
  accessibilityRole: "tab", accessibilityLabel: label, accessibilityState: { selected: Boolean(focused) }, "aria-selected": Boolean(focused),
  accessibilityShowsLargeContentViewer: true, accessibilityLargeContentTitle: label,
} as const);

function Tab({ label, icon, on, isFocused, style: _style, ref, ...props }: TabTriggerSlotProps & { label: string; icon: IconName; on: IconName }) {
  const theme = useTheme();
  const { fontSize, ...text } = useLabel();
  const color = isFocused ? theme.ink : theme.muted;
  return (
    <Pressable {...props} ref={ref as Ref<ViewInstance>} {...spoken(label, isFocused)} style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
      <View style={[styles.pill, isFocused && { backgroundColor: theme.panel }]}><Icon name={isFocused ? on : icon} color={color} size={24} /></View>
      <Text {...text} style={{ fontFamily: isFocused ? fonts.black : fonts.bold, fontSize, color }}>{label}</Text>
    </Pressable>
  );
}

function Center({ label, isFocused, style: _style, ref, ...props }: TabTriggerSlotProps & { label: string }) {
  const theme = useTheme();
  const { fontSize, ...text } = useLabel();
  return (
    <Pressable {...props} ref={ref as Ref<ViewInstance>} {...spoken(label, isFocused)} style={({ pressed }) => [styles.tab, styles.center, pressed && styles.pressed]}>
      <View style={[styles.circle, { backgroundColor: isFocused ? theme.red : theme.ink, borderColor: theme.page }]}>
        <Icon name={isFocused ? "askOn" : "ask"} color={isFocused ? theme.onRed : theme.page} size={32} />
      </View>
      <Text {...text} style={{ fontFamily: fonts.black, fontSize, color: theme.ink }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: { flex: 1, minHeight: 0 },
  bar: { flexDirection: "row", alignItems: "flex-end", marginTop: -RISE, paddingTop: RISE, paddingHorizontal: 4 },
  plate: { position: "absolute", top: RISE, left: 0, right: 0, bottom: 0, borderTopWidth: 1.5 },
  tab: { flex: 1, minHeight: 60, alignItems: "center", justifyContent: "flex-end", gap: 2, paddingTop: 6 },
  center: { marginTop: -RISE, paddingTop: 0 },
  pill: { width: 52, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  circle: { width: CIRCLE + HALO * 2, height: CIRCLE + HALO * 2, borderRadius: CIRCLE, borderWidth: HALO, alignItems: "center", justifyContent: "center", marginBottom: -4 },
  pressed: { opacity: 0.75 },
});
