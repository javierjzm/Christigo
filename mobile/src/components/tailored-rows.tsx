import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTailored } from "@/lib/queries";
import { isRead, progress } from "@/lib/tailored";
import { GUTTER } from "@/theme";
import { Row } from "./row";
import { Txt } from "./text";

/** Las lecturas a medida que hay, primero las que están a medias. Con "ask", también cómo pedir otras. */
export function TailoredRows({ ask = false, space = false }: { ask?: boolean; space?: boolean }) {
  const list = useTailored().data ?? [];
  if (!list.length && !ask) return null;
  const shown = [...list].sort((a, b) => Number(isRead(a)) - Number(isRead(b)));
  return (
    <View style={space && styles.space}>
      <Txt variant="heading" style={styles.title}>Lecturas para ti</Txt>
      {ask && <Row title="Prepárame unas lecturas" detail="Cuéntame qué te pasa y elijo de 3 a 7 días." onPress={() => router.push("/preparar")} />}
      {(ask ? shown.slice(0, 3) : shown).map((set) => (
        <Row key={set.id} title={set.title} detail={progress(set)} onPress={() => router.push({ pathname: "/lecturas/[id]", params: { id: set.id } })} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ title: { paddingHorizontal: GUTTER, paddingBottom: 4 }, space: { paddingTop: 26 } });
