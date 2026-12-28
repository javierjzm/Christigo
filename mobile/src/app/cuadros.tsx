import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Painting } from "@/components/painting";
import { Txt } from "@/components/text";
import { useBigText } from "@/lib/access";
import { canvasOf, piecesOf } from "@/lib/paint";
import { useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const GAP = 14;

/** Todos los cuadros del viaje: los terminados, el que está a medias y los que siguen a lápiz. */
export default function PaintingsScreen() {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();
  const columns = useBigText() ? 1 : 2;
  const wide = Math.min(useWindowDimensions().width, MAX_WIDTH) - GUTTER * 2;
  const side = Math.floor((wide - GAP * (columns - 1)) / columns);
  const { parts, done } = useRoute();
  const list = parts.flatMap((p) => p.stages).map((stage) => ({ stage, canvas: canvasOf(stage, done) }));
  const whole = list.filter((x) => x.canvas.whole).length;
  return (
    <FlatList
      key={columns} data={list} numColumns={columns} keyExtractor={(x) => x.stage.id}
      style={{ backgroundColor: theme.page }} contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.list, { paddingBottom: bottom + 32 }]} columnWrapperStyle={columns > 1 ? styles.row : undefined}
      initialNumToRender={6} maxToRenderPerBatch={4} windowSize={5}
      ListHeaderComponent={(
        <View style={styles.head}>
          <Txt variant="strong">{`${whole} de ${list.length} cuadros terminados`}</Txt>
          <Txt>Cada etapa del viaje es un cuadro a lápiz. Cada día que lees, pintas un trozo.</Txt>
        </View>
      )}
      renderItem={({ item: { stage, canvas } }) => (
        <Pressable accessibilityRole="button" accessibilityLabel={`${stage.name}. ${piecesOf(canvas)}. ${canvas.title}`} onPress={() => router.push({ pathname: "/cuadro/[id]", params: { id: stage.id } })}
          style={({ pressed }) => [{ width: side }, styles.item, pressed && styles.pressed]}>
          <Painting canvas={canvas} height={side} square />
          <View>
            <Txt variant="strong">{stage.name}</Txt>
            <Txt variant="small" color={canvas.whole ? theme.success : undefined}>{piecesOf(canvas)}</Txt>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: GUTTER, paddingTop: 8, gap: 24, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  row: { gap: GAP },
  head: { gap: 6 },
  item: { gap: 8 },
  pressed: { opacity: 0.75 },
});
