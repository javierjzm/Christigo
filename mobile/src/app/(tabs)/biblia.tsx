import { router } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Icon } from "@/components/icon";
import { TabHead } from "@/components/screen";
import { Txt } from "@/components/text";
import { BOOKS } from "@/data/books";
import { useBigText } from "@/lib/access";
import { findBooks, findPlace } from "@/lib/find";
import { useLastChapter } from "@/lib/last-chapter";
import { SHELVES, VOLUMES, type Volume } from "@/lib/library";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const openBook = (book: string) => router.push({ pathname: "/libro/[book]", params: { book } });
const jump = (book: string, chapter: number, verse?: number) => router.push({ pathname: "/historia", params: { libro: book, capitulo: String(chapter), ...(verse && { v: String(verse) }) } });

/** La Biblia entera: buscar un pasaje, seguir por donde se iba o elegir un libro, del 1 al 66. */
export default function BibleScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const last = useLastChapter();
  const [query, setQuery] = useState("");
  const scroll = useRef<ScrollViewInstance>(null);
  const second = useRef(0);
  const place = findPlace(query);
  const codes = findBooks(query).map((b) => b.code);
  const found = VOLUMES.filter((v) => codes.includes(v.code));
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView ref={scroll} contentInsetAdjustmentBehavior="never" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={[styles.list, { paddingTop: insets.top + 6 }]}>
        <TabHead title="Biblia" />
        <View style={styles.head}>
          <Field label="Buscar un libro o un pasaje" placeholder="Juan 3:16" value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none" returnKeyType="go" clearButtonMode="while-editing"
            onSubmitEditing={() => { if (place) jump(place.book, place.chapter, place.verse); else if (found.length === 1) openBook(found[0].code); }} />
          {place && <Direct title={`Leer ${BOOKS[place.book]} ${place.chapter}${place.verse ? `:${place.verse}` : ""}`} go={() => jump(place.book, place.chapter, place.verse)} />}
          {!query && last && <Direct title={`Seguir en ${BOOKS[last.book]} ${last.chapter}`} go={() => jump(last.book, last.chapter)} />}
          {!query && <Button kind="soft" icon="down" onPress={() => scroll.current?.scrollTo({ y: second.current - insets.top, animated: true })}>Ir al Nuevo Testamento</Button>}
        </View>
        {query ? (
          <>
            {found.map((v) => <BookRow key={v.code} volume={v} />)}
            {!found.length && !place && <Txt style={styles.empty}>Esta Biblia no trae ningún libro con ese nombre. Revisa cómo está escrito. Los siete libros propios de la Biblia católica, como Tobías o Macabeos, no están.</Txt>}
          </>
        ) : SHELVES.map((shelf, i) => {
          const opens = shelf.testament !== SHELVES[i - 1]?.testament;
          return (
            <View key={shelf.name} onLayout={opens && i ? (e) => { second.current = e.nativeEvent.layout.y; } : undefined}>
              {opens && <Txt variant="title" style={styles.testament}>{shelf.testament}</Txt>}
              <View style={styles.shelf}>
                <Txt variant="heading">{shelf.name}</Txt>
                <Txt>{shelf.about}</Txt>
              </View>
              {shelf.books.map((v) => <BookRow key={v.code} volume={v} />)}
            </View>
          );
        })}
      </ScrollView>
      <View pointerEvents="none" style={[styles.strip, { height: insets.top, backgroundColor: theme.page }]} />
    </View>
  );
}

/** Un libro: su número, en rojo como los de los versículos, su nombre y qué cuenta. */
function BookRow({ volume: { code, name, number, line } }: { volume: Volume }) {
  const theme = useTheme();
  const big = useBigText();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${number}, ${name}. ${line}`} onPress={() => openBook(code)}
      style={({ pressed }) => [styles.book, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
      <Txt variant="title" accessibilityRole="none" color={theme.mark} style={[styles.number, big && styles.wide]}>{number}</Txt>
      <View style={styles.words}>
        <Txt variant="heading" accessibilityRole="none">{name}</Txt>
        <Txt variant="small">{line}</Txt>
      </View>
    </Pressable>
  );
}

function Direct({ title, go }: { title: string; go: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={go} style={({ pressed }) => [styles.direct, { borderColor: theme.edge, backgroundColor: pressed ? theme.press : theme.panel }]}>
      <Icon name="book" color={theme.ink} size={22} />
      <Txt variant="strong" style={styles.fill}>{title}</Txt>
      <Icon name="forward" color={theme.muted} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingBottom: 60 },
  head: { gap: 14, paddingHorizontal: GUTTER, paddingBottom: 10 },
  direct: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, borderRadius: 17, borderWidth: 1.5, paddingHorizontal: 16, paddingVertical: 10 },
  testament: { paddingHorizontal: GUTTER, paddingTop: 26 },
  shelf: { gap: 2, paddingHorizontal: GUTTER, paddingTop: 22, paddingBottom: 8 },
  book: { minHeight: 76, flexDirection: "row", gap: 12, paddingHorizontal: GUTTER, paddingVertical: 12, borderBottomWidth: 1.5 },
  number: { width: 42, fontVariant: ["tabular-nums"] },
  wide: { width: 58 },
  words: { flex: 1, gap: 1 },
  empty: { paddingHorizontal: GUTTER, paddingVertical: 20 },
  strip: { position: "absolute", top: 0, left: 0, right: 0 },
});
