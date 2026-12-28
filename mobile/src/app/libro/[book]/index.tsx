import { router, Stack, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hero } from "@/components/hero";
import { Icon } from "@/components/icon";
import { Txt } from "@/components/text";
import { BOOKS } from "@/data/books";
import { artOfBook } from "@/lib/art";
import { chapterCount } from "@/lib/bible";
import { useReadParts } from "@/lib/local";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const CIRCLE = 54;

export default function BookScreen() {
  const { book } = useLocalSearchParams<{ book: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const parts = useReadParts();
  const chapters = Array.from({ length: chapterCount(book) }, (_, i) => i + 1);
  // Círculos de borde a borde del margen, alineados con el título.
  const room = Math.min(width, MAX_WIDTH) - GUTTER * 2;
  const columns = Math.max(4, Math.floor((room + 14) / (CIRCLE + 14)));
  const gap = Math.floor((room - columns * CIRCLE) / (columns - 1) * 10) / 10;
  if (!chapters.length) return <View style={styles.missing}><Txt>Este libro no existe.</Txt></View>;
  return (
    <ScrollView style={{ backgroundColor: theme.page }} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
      <Stack.Screen options={{ title: "", headerTransparent: true, headerStyle: { backgroundColor: "transparent" }, headerTintColor: "#ffffff" }} />
      <Hero art={artOfBook(book)} title={BOOKS[book]} text={chapters.length === 1 ? "Un solo capítulo" : `${chapters.length} capítulos`} />
      {chapters.some((n) => parts.includes(`${book} ${n}`)) && (
        <View style={styles.legend}><Icon name="check" color={theme.success} size={16} /><Txt variant="small">Capítulos que ya has leído</Txt></View>
      )}
      <View style={[styles.grid, { columnGap: gap }]}>
        {chapters.map((n) => {
          const read = parts.includes(`${book} ${n}`);
          return (
            <Pressable
              key={n} accessibilityRole="button" accessibilityLabel={`Capítulo ${n}${read ? ", leído" : ""}`}
              onPress={() => router.push({ pathname: "/historia", params: { libro: book, capitulo: String(n) } })}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <View style={[styles.circle, { backgroundColor: theme.panel, borderColor: theme.edge }]}>
                <Txt variant="strong" maxFontSizeMultiplier={1.5} style={styles.number}>{n}</Txt>
                {read && <Icon name="check" color={theme.success} size={16} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 14, paddingHorizontal: GUTTER, paddingTop: 20, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  legend: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: GUTTER, paddingTop: 10, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  number: { lineHeight: 24 },
  pressed: { opacity: 0.6 },
});
