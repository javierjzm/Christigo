import { useEffect, useSyncExternalStore } from "react";
import { AccessibilityInfo, StyleSheet } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import { Txt } from "./text";

let current: { text: string; id: number } | null = null;
const listeners = new Set<() => void>();
const change = (next: typeof current) => { current = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Confirma algo que ya ha pasado. No interrumpe ni pide nada. */
export function say(text: string) {
  change({ text, id: Date.now() });
  AccessibilityInfo.announceForAccessibility(text);
}

export function Toast() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useSyncExternalStore(subscribe, () => current, () => null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => change(null), 1800 + toast.text.length * 60);
    return () => clearTimeout(timer);
  }, [toast]);
  if (!toast) return null;
  return (
    <Animated.View key={toast.id} entering={FadeInDown.duration(180)} exiting={FadeOut.duration(150)} pointerEvents="none"
      style={[styles.toast, { backgroundColor: theme.ink, bottom: insets.bottom + 100 }]}>
      <Txt variant="strong" color={theme.page} center style={styles.text}>{toast.text}</Txt>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: { position: "absolute", alignSelf: "center", maxWidth: "88%", borderRadius: 22, paddingHorizontal: 20, paddingVertical: 11 },
  text: { fontSize: 18, lineHeight: 24 },
});
