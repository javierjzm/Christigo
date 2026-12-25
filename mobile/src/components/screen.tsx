import { router } from "expo-router";
import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";
import { IconButton } from "./icon-button";
import { Txt } from "./text";

/** Título de una pestaña y, siempre a la derecha, la entrada a Tú. */
export const TabHead = ({ title }: { title: string }) => (
  <View style={styles.head}>
    <Txt variant="display" style={styles.fill}>{title}</Txt>
    <IconButton icon="person" word="Tú" label="Tú: letra, avisos y cuenta" onPress={() => router.push("/tu")} />
  </View>
);

/** Pantalla de pestaña: título, entrada a Tú y contenido que pasa por debajo de la barra. */
export function TabScreen({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.tab, { paddingTop: Platform.OS === "ios" ? 6 : insets.top + 6 }]}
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
  tab: { paddingBottom: 36, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  stack: { paddingTop: 4, flexGrow: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  head: { flexDirection: "row", alignItems: "center", minHeight: 52, paddingLeft: GUTTER, paddingRight: 8, paddingBottom: 4 },
  strip: { position: "absolute", top: 0, left: 0, right: 0 },
  block: { paddingHorizontal: GUTTER, paddingVertical: 14 },
});
