import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";
import { Txt } from "./text";

/** Título de una pestaña. */
export const TabHead = ({ title }: { title: string }) => (
  <View style={styles.head}>
    <Txt variant="display" style={styles.fill}>{title}</Txt>
  </View>
);

/** Pantalla de pestaña: título y contenido, encima de la barra. */
export function TabScreen({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[styles.tab, { paddingTop: insets.top + 6 }]}
      >
        <TabHead title={title} />
        {children}
      </ScrollView>
      {/* El contenido no se mezcla con la hora y la batería. */}
      <View pointerEvents="none" style={[styles.strip, { height: insets.top, backgroundColor: theme.page }]} />
    </View>
  );
}

/** Pantalla con cabecera del sistema. */
export function StackScreen({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: theme.page }} contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.stack, { paddingBottom: insets.bottom + 32 }]}
    >
      {children}
    </ScrollView>
  );
}

export const Block = ({ children, gap = 12 }: { children: ReactNode; gap?: number }) => <View style={[styles.block, { gap }]}>{children}</View>;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tab: { paddingBottom: 60, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  stack: { paddingTop: 4, flexGrow: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  head: { flexDirection: "row", alignItems: "center", minHeight: 52, paddingHorizontal: GUTTER, paddingBottom: 4 },
  strip: { position: "absolute", top: 0, left: 0, right: 0 },
  block: { paddingHorizontal: GUTTER, paddingVertical: 14 },
});
