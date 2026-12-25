import { router, useLocalSearchParams } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { ErrorNote, Failure, Loading } from "@/components/state";
import { Txt } from "@/components/text";
import { formatRef } from "@/lib/bible";
import { useDeleteTailored, useTailored } from "@/lib/queries";
import { nextDay, progress, type Tailored } from "@/lib/tailored";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

export default function TailoredScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const list = useTailored();
  const set = list.data?.find((s) => s.id === id);
  if (set) return <Content set={set} />;
  if (list.isError) return <Failure error={list.error} retry={() => void list.refetch()} />;
  return list.data ? <View style={styles.missing}><Txt>Estas lecturas ya no existen.</Txt></View> : <Loading />;
}

/** Unas lecturas a medida: sus días, por qué se eligió cada uno y cuál toca. */
function Content({ set }: { set: Tailored }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const remove = useDeleteTailored();
  const next = nextDay(set);
  const open = (day: number) => router.push({ pathname: "/historia", params: { pasajes: set.days[day - 1].ref, lecturas: set.id, numero: String(day) } });
  const erase = () => remove.mutate(set.id, { onSuccess: () => router.back() });
  const confirm = () => {
    if (Platform.OS === "web") return erase();
    Alert.alert("¿Borrar estas lecturas?", "Se borran de tu cuenta y no se pueden recuperar.", [
      { text: "Cancelar", style: "cancel" }, { text: "Borrar", style: "destructive", onPress: erase },
    ]);
  };
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.column}>
        <View style={styles.head}>
          <Txt variant="display">{set.title}</Txt>
          <Txt variant="strong">{progress(set)}</Txt>
        </View>
        {set.days.map((day, i) => {
          const did = set.done.includes(i + 1);
          const state = did ? "Hecho" : next === i + 1 ? "Ahora" : "Pendiente";
          return (
            <Pressable key={day.ref} accessibilityRole="button" accessibilityLabel={`Día ${i + 1}, ${day.title}. ${formatRef(day.ref)}. ${state}. ${day.reason}`} onPress={() => open(i + 1)}
              style={({ pressed }) => [styles.day, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
              <View style={styles.top}>
                <Txt variant="strong" style={styles.grow}>{`${i + 1}. ${day.title}`}</Txt>
                <View style={styles.state}>
                  {did && <Icon name="check" color={theme.success} size={18} />}
                  <Txt variant={state === "Pendiente" ? "small" : "strong"} color={did ? theme.success : state === "Ahora" ? theme.mark : undefined} style={styles.stateText}>{state}</Txt>
                </View>
              </View>
              <Txt variant="small">{formatRef(day.ref)}</Txt>
              {day.reason !== "" && <Txt>{day.reason}</Txt>}
            </Pressable>
          );
        })}
        <View style={styles.end}>
          <Txt variant="small">Pasajes elegidos por una IA a partir de lo que contaste. No cuentan en los 90 días de tu viaje.</Txt>
          <ErrorNote error={remove.error} />
          <Button kind="text" icon="trash" style={styles.left} disabled={remove.isPending} onPress={confirm}>Borrar estas lecturas</Button>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        {next ? <Button onPress={() => open(next)}>{`Leer el día ${next}`}</Button> : <Txt variant="strong" center>Las has leído todas. Toca un día para repetirlo.</Txt>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingBottom: 24 },
  head: { paddingHorizontal: GUTTER, paddingTop: 6, paddingBottom: 10, gap: 6 },
  day: { minHeight: 76, paddingHorizontal: GUTTER, paddingVertical: 14, gap: 4, borderBottomWidth: 1.5 },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  state: { flexDirection: "row", alignItems: "center", gap: 6 },
  stateText: { fontSize: 17, lineHeight: 26 },
  end: { paddingHorizontal: GUTTER, paddingTop: 18, gap: 10 },
  left: { alignSelf: "flex-start", paddingHorizontal: 0 },
  foot: { paddingHorizontal: GUTTER, paddingTop: 12, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
