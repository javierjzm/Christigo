import { router } from "expo-router";
import { FlatList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Listen } from "@/components/listen";
import { Failure, Loading } from "@/components/state";
import { Txt } from "@/components/text";
import { formatRef, parseRef, passageText, spokenRef } from "@/lib/bible";
import { useFavorites, useSaveFavorite } from "@/lib/queries";
import { sharePassage } from "@/lib/share";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

export default function SavedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const favorites = useFavorites();
  const save = useSaveFavorite();
  if (!favorites.data) return favorites.isError ? <Failure error={favorites.error} retry={() => void favorites.refetch()} /> : <Loading />;
  return (
    <FlatList
      data={favorites.data} keyExtractor={(ref) => ref} style={{ backgroundColor: theme.page }} contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" }}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Txt>Toca «Guardar» debajo de un versículo y aparecerá aquí.</Txt>
          <Button kind="soft" onPress={() => router.dismissTo("/biblia")}>Abrir la Biblia</Button>
        </View>
      }
      renderItem={({ item }) => {
        const ref = parseRef(item);
        if (!ref) return null;
        return (
          <View style={[styles.item, { borderColor: theme.line }]}>
            <Txt variant="reading">{passageText(item)}</Txt>
            <Listen text={`${passageText(item)} ${spokenRef(item)}`} what={formatRef(item)} style={styles.listen} />
            <View style={styles.foot}>
              <Txt variant="strong" color={theme.mark} style={styles.grow} accessibilityRole="button" accessibilityHint="Abre el capítulo"
                onPress={() => router.push({ pathname: "/historia", params: { libro: ref.book, capitulo: String(ref.chapter), v: String(ref.from) } })}>{formatRef(item)}</Txt>
              <IconButton icon="share" word="Compartir" label={`Compartir ${formatRef(item)}`} onPress={() => void sharePassage(item)} />
              <IconButton icon="saved" word="Quitar" label={`Quitar ${formatRef(item)} de guardados`} onPress={() => save.mutate({ ref: item, saved: false })} />
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  empty: { padding: GUTTER, gap: 18 },
  item: { paddingHorizontal: GUTTER, paddingTop: 18, paddingBottom: 6, borderBottomWidth: 1.5 },
  listen: { alignSelf: "flex-start", marginTop: 12 },
  foot: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginRight: -10 },
  grow: { flex: 1, paddingVertical: 11 },
});
