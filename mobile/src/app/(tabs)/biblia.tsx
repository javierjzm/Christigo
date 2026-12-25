import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Field } from "@/components/field";
import { Icon } from "@/components/icon";
import { TabHead } from "@/components/screen";
import { Txt } from "@/components/text";
import { BOOKS } from "@/data/books";
import { useBigText } from "@/lib/access";
import { findBooks, findPlace } from "@/lib/find";
import { useLastChapter } from "@/lib/last-chapter";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const CODES = Object.keys(BOOKS);
const NEW = CODES.indexOf("MAT");
const isNew = (book: string) => CODES.indexOf(book) >= NEW;

/** La Biblia entera: buscar un pasaje, seguir por donde se iba o elegir un libro. */
export default function BibleScreen() {
  const theme = useTheme();
  const big = useBigText();
  const insets = useSafeAreaInsets();
  const last = useLastChapter();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<boolean | null>(null);
  const second = picked ?? (last ? isNew(last.book) : false);
  const place = findPlace(query);
  const found = findBooks(query);
  const books = query ? found : found.filter((b) => isNew(b.code) === second);
  const open = (book: string) => router.push({ pathname: "/libro/[book]", params: { book } });
  const jump = (book: string, chapter: number, verse?: number) => router.push({ pathname: "/historia", params: { libro: book, capitulo: String(chapter), ...(verse && { v: String(verse) }) } });
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <FlatList
        data={books} keyExtractor={(b) => b.code} key={big ? "una" : "dos"} numColumns={big ? 1 : 2} contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" columnWrapperStyle={big ? undefined : styles.columns}
        contentContainerStyle={[styles.list, { paddingTop: Platform.OS === "ios" ? 6 : insets.top + 6 }]}
        ListHeaderComponent={
          <View style={styles.head}>
            <View style={styles.title}><TabHead title="Biblia" /></View>
            <Field label="Buscar un libro o un pasaje" placeholder="Juan 3:16" value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none" returnKeyType="go" clearButtonMode="while-editing"
              onSubmitEditing={() => { if (place) jump(place.book, place.chapter, place.verse); else if (books.length === 1) open(books[0].code); }} />
            {place && <Direct title={`Leer ${BOOKS[place.book]} ${place.chapter}${place.verse ? `:${place.verse}` : ""}`} go={() => jump(place.book, place.chapter, place.verse)} />}
            {!query && last && <Direct title={`Seguir en ${BOOKS[last.book]} ${last.chapter}`} go={() => jump(last.book, last.chapter)} />}
            {!query && (
              <View accessibilityRole="radiogroup" style={[styles.halves, big && styles.stack]}>
                {["Antiguo Testamento", "Nuevo Testamento"].map((name, i) => {
                  const on = second === Boolean(i);
                  return (
                    <Pressable key={name} accessibilityRole="radio" aria-checked={on} onPress={() => setPicked(Boolean(i))}
                      style={[styles.half, !big && styles.fill, { backgroundColor: on ? theme.mine : theme.panel }]}>
                      <Txt variant="strong" center color={on ? theme.onMine : theme.ink}>{name}</Txt>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={place ? undefined : <Txt style={styles.empty}>Esta Biblia no trae ningún libro con ese nombre. Revisa cómo está escrito. Los siete libros propios de la Biblia católica, como Tobías o Macabeos, no están.</Txt>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => open(item.code)} style={({ pressed }) => [styles.book, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
            <Txt variant="strong">{item.name}</Txt>
          </Pressable>
        )}
      />
      <View pointerEvents="none" style={[styles.strip, { height: insets.top, backgroundColor: theme.page }]} />
    </View>
  );
}

function Direct({ title, go }: { title: string; go: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={go} style={({ pressed }) => [styles.direct, { backgroundColor: pressed ? theme.press : theme.panel }]}>
      <Icon name="book" color={theme.ink} size={22} />
      <Txt variant="strong" style={styles.fill}>{title}</Txt>
      <Icon name="forward" color={theme.muted} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingHorizontal: GUTTER, paddingBottom: 36 },
  title: { marginHorizontal: -GUTTER },
  head: { gap: 14, paddingBottom: 10 },
  direct: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 10 },
  halves: { flexDirection: "row", gap: 10 },
  stack: { flexDirection: "column" },
  half: { minHeight: 56, borderRadius: 17, alignItems: "center", justifyContent: "center", paddingHorizontal: 8, paddingVertical: 8 },
  columns: { gap: 20 },
  book: { flex: 1, minHeight: 58, justifyContent: "center", borderBottomWidth: 1.5, paddingVertical: 10 },
  empty: { paddingVertical: 20 },
  strip: { position: "absolute", top: 0, left: 0, right: 0 },
});
