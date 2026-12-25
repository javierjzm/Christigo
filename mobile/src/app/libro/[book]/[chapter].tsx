import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Listen } from "@/components/listen";
import { Txt } from "@/components/text";
import { BOOKS } from "@/data/books";
import { formatRef, getChapter, neighbour, psalmTitle, type Verse } from "@/lib/bible";
import { saveLastChapter } from "@/lib/last-chapter";
import { sharePassage } from "@/lib/share";
import { usePremium } from "@/lib/queries";
import { useTalk } from "@/lib/talk";
import { useSaved } from "@/lib/use-saved";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

export default function ChapterScreen() {
  const params = useLocalSearchParams<{ book: string; chapter: string; v?: string }>();
  const book = params.book;
  const chapter = Number(params.chapter);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const verses = useMemo(() => getChapter(book, chapter), [book, chapter]);
  const [chosen, setChosen] = useState<number | null>(null);
  const list = useRef<FlatList<Verse>>(null);
  const target = params.v ? verses.findIndex((v) => v.number === Number(params.v)) : -1;

  useEffect(() => { if (verses.length) void saveLastChapter({ book, chapter }); }, [book, chapter, verses]);

  const renderItem = useCallback(({ item }: { item: Verse }) => {
    const active = chosen === item.number;
    return (
      <Pressable
        accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${item.number}. ${item.text}`}
        accessibilityHint="Muestra las acciones del versículo"
        onPress={() => setChosen(active ? null : item.number)}
        style={[styles.verse, active && { backgroundColor: theme.panel }]}
      >
        <Txt variant="strong" color={theme.mark} style={styles.number} maxFontSizeMultiplier={1.4}>{item.number}</Txt>
        <Txt variant="reading" style={styles.text}>{item.text}</Txt>
      </Pressable>
    );
  }, [chosen, theme]);

  const go = (step: 1 | -1) => {
    const next = neighbour(book, chapter, step);
    if (next) router.replace({ pathname: "/libro/[book]/[chapter]", params: { book: next.book, chapter: String(next.chapter) } });
  };
  const before = neighbour(book, chapter, -1);
  const after = neighbour(book, chapter, 1);
  const label = (p: { book: string; chapter: number }) => `${BOOKS[p.book]} ${p.chapter}`;
  const title = psalmTitle(book, chapter);

  if (!verses.length) return <View style={styles.missing}><Txt>Este capítulo no existe.</Txt></View>;
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <Stack.Screen options={{
        title: `${BOOKS[book]} ${chapter}`,
        headerRight: () => <IconButton icon="book" word="Por páginas" onPress={() => router.replace({ pathname: "/historia", params: { libro: book, capitulo: String(chapter) } })} />,
      }} />
      <View style={styles.listen}><Listen key={`${book}${chapter}`} text={verses.map((v) => v.text).join(" ")} what={`${BOOKS[book]} ${chapter}`} /></View>
      <FlatList
        key={`${book}${chapter}`} ref={list} data={verses} keyExtractor={(v) => String(v.number)} renderItem={renderItem}
        contentInsetAdjustmentBehavior="automatic"
        initialNumToRender={Math.max(16, target + 4)}
        onLayout={() => {
          if (target > 0) requestAnimationFrame(() => list.current?.scrollToIndex({ index: target, animated: false, viewPosition: 0.2 }));
        }}
        onScrollToIndexFailed={({ averageItemLength, index }) => list.current?.scrollToOffset({ offset: averageItemLength * index, animated: false })}
        contentContainerStyle={[styles.column, { paddingBottom: insets.bottom + (chosen ? 190 : 28) }]}
        ListHeaderComponent={
          <View style={styles.head}>
            {title && <Txt variant="small">{title}</Txt>}
          </View>
        }
        ListFooterComponent={
          <View style={styles.nav}>
            {before ? <Button kind="text" icon="back" onPress={() => go(-1)}>{label(before)}</Button> : <View />}
            {after && <Button kind="soft" onPress={() => go(1)}>{label(after)}</Button>}
          </View>
        }
      />
      {chosen !== null && <VerseBar passage={`${book} ${chapter}:${chosen}`} onClose={() => setChosen(null)} bottom={insets.bottom} />}
    </View>
  );
}

function VerseBar({ passage, onClose, bottom }: { passage: string; onClose: () => void; bottom: number }) {
  const theme = useTheme();
  const talk = useTalk();
  const premium = usePremium();
  const { saved, toggle } = useSaved(passage);
  return (
    <View style={[styles.bar, { backgroundColor: theme.panel, paddingBottom: bottom + 8 }]}>
      <Txt variant="strong" style={styles.whole}>{formatRef(passage)}</Txt>
      {premium && <IconButton icon="talk" word="Preguntar" label="Preguntar sobre este versículo" onPress={() => { talk.setQuote(passage); router.dismissTo("/hablar"); }} />}
      <IconButton icon={saved ? "saved" : "save"} word={saved ? "Guardado" : "Guardar"} label={saved ? "Guardado. Toca para quitarlo" : "Guardar versículo"} onPress={toggle} />
      <IconButton icon="share" word="Compartir" label="Compartir versículo" onPress={() => void sharePassage(passage)} />
      <IconButton icon="close" word="Cerrar" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  listen: { paddingHorizontal: GUTTER, paddingVertical: 8, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  head: { paddingHorizontal: GUTTER, paddingBottom: 10 },
  verse: { flexDirection: "row", minHeight: 44, paddingLeft: 12, paddingRight: GUTTER, paddingVertical: 6 },
  number: { width: 38, textAlign: "right", paddingRight: 9, lineHeight: 32, fontSize: 17 },
  text: { flex: 1 },
  nav: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: GUTTER, paddingTop: 32, gap: 16 },
  whole: { width: "100%", paddingLeft: 11 },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", flexWrap: "wrap", alignItems: "center", paddingHorizontal: 7, paddingTop: 12 },
});
