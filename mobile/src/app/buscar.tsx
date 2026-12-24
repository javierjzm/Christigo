import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Field } from "@/components/field";
import { Icon } from "@/components/icon";
import { Picture, Shade } from "@/components/picture";
import { Txt } from "@/components/text";
import { BOOKS } from "@/data/books";
import { useBigText } from "@/lib/access";
import { artOfBook } from "@/lib/art";
import { findBooks, findPlace } from "@/lib/find";
import { useLastChapter } from "@/lib/last-chapter";
import { GUTTER, MAX_WIDTH, OVER, useTheme } from "@/theme";

const FEATURED = ["GEN", "PSA", "JON", "RUT", "LUK", "DAN"];

export default function SearchScreen() {
  const theme = useTheme();
  const big = useBigText();
  const insets = useSafeAreaInsets();
  const last = useLastChapter();
  const [query, setQuery] = useState("");
  const place = findPlace(query);
  const books = findBooks(query);
  const open = (book: string) => router.push({ pathname: "/libro/[book]", params: { book } });
  const jump = (book: string, chapter: number, verse?: number) => router.push({ pathname: "/historia", params: { libro: book, capitulo: String(chapter), ...(verse && { v: String(verse) }) } });
  return (
    <FlatList
      data={books} keyExtractor={(b) => b.code} key={big ? "una" : "dos"} numColumns={big ? 1 : 2} style={{ backgroundColor: theme.page }} contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" columnWrapperStyle={big ? undefined : styles.columns}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
      ListHeaderComponent={
        <View style={styles.head}>
          <Field label="Libro o pasaje" placeholder="Juan 3:16" value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none" returnKeyType="go" clearButtonMode="while-editing"
            onSubmitEditing={() => { if (place) jump(place.book, place.chapter, place.verse); else if (books.length === 1) open(books[0].code); }} />
          {place && <Direct title={`Leer ${BOOKS[place.book]} ${place.chapter}${place.verse ? `:${place.verse}` : ""}`} go={() => jump(place.book, place.chapter, place.verse)} />}
          {!query && last && <Direct title={`Seguir en ${BOOKS[last.book]} ${last.chapter}`} go={() => jump(last.book, last.chapter)} />}
          {!query && (
            <View style={styles.grid}>
              {FEATURED.map((book) => (
                <Pressable key={book} accessibilityRole="button" accessibilityLabel={BOOKS[book]} onPress={() => open(book)} style={({ pressed }) => [styles.cell, pressed && styles.pressed]}>
                  <View style={styles.art}>
                    <Picture art={artOfBook(book)} />
                    <Shade height="70%" />
                    <Txt variant="strong" color={OVER.ink} maxFontSizeMultiplier={1.3} style={styles.cellText}>{BOOKS[book]}</Txt>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      }
      ListEmptyComponent={place ? undefined : <Txt style={styles.empty}>No hay ningún libro con ese nombre.</Txt>}
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" onPress={() => open(item.code)} style={({ pressed }) => [styles.book, { borderColor: theme.line }, pressed && styles.pressed]}>
          <Txt variant="strong">{item.name}</Txt>
        </Pressable>
      )}
    />
  );
}

function Direct({ title, go }: { title: string; go: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={go} style={({ pressed }) => [styles.direct, { backgroundColor: theme.panel }, pressed && styles.pressed]}>
      <Txt variant="strong" style={styles.grow}>{title}</Txt>
      <Icon name="forward" color={theme.muted} size={16} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingHorizontal: GUTTER },
  head: { gap: 14, paddingTop: 6, paddingBottom: 14 },
  direct: { flexDirection: "row", alignItems: "center", minHeight: 54, borderRadius: 17, paddingHorizontal: 18 },
  grow: { flex: 1 },
  pressed: { opacity: 0.65 },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -1.5 },
  cell: { width: "33.333%", aspectRatio: 1, padding: 1.5 },
  art: { flex: 1, overflow: "hidden", justifyContent: "flex-end", backgroundColor: OVER.onLabel },
  cellText: { fontSize: 16, lineHeight: 19, padding: 9 },
  columns: { gap: 20 },
  book: { flex: 1, minHeight: 50, justifyContent: "center", borderBottomWidth: 2, paddingVertical: 8 },
  empty: { paddingVertical: 20 },
});
