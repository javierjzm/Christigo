import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { errorText } from "@/lib/server";
import { useTheme } from "@/theme";
import { Button } from "./button";
import { Txt } from "./text";

/** Espera. El indicador tarda un momento en salir para no parpadear en cargas rápidas. */
export function Loading({ color }: { color?: string }) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 250);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.center} accessibilityLabel="Cargando" accessibilityRole="progressbar">
      {visible && <ActivityIndicator color={color ?? theme.muted} size="large" />}
    </View>
  );
}

export function Failure({ error, retry, color }: { error: unknown; retry: () => void; color?: string }) {
  return (
    <View style={styles.center}>
      <Txt center color={color} accessibilityRole="alert">{errorText(error)}</Txt>
      <Button kind="soft" onPress={retry}>Reintentar</Button>
    </View>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  const theme = useTheme();
  if (!error) return null;
  return <Txt variant="strong" color={theme.mark} accessibilityRole="alert" accessibilityLiveRegion="polite">{errorText(error)}</Txt>;
}

const styles = StyleSheet.create({
  center: { flex: 1, minHeight: 220, alignItems: "center", justifyContent: "center", gap: 20, padding: 32 },
});
