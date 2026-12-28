import { router, Stack, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Hero } from "@/components/hero";
import { Icon } from "@/components/icon";
import { Row } from "@/components/row";
import { Txt } from "@/components/text";
import { canvasOf, piecesOf } from "@/lib/paint";
import { stepDetail } from "@/lib/steps";
import { placeOf, type Stage } from "@/lib/route";
import { useChosen, useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

export default function StageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { parts } = useRoute();
  const stage = parts.flatMap((p) => p.stages).find((s) => s.id === id);
  return stage ? <Content stage={stage} /> : <View style={styles.missing}><Txt>Esta etapa no existe.</Txt></View>;
}

/** Una etapa: de qué va, sus días con su estado y cómo ir a ella. */
function Content({ stage }: { stage: Stage }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { parts, done, next } = useRoute();
  const { choose } = useChosen();
  const following = stage.steps.find((s) => !done(s.key));
  const current = next !== undefined && placeOf(parts, next.key)?.stage.id === stage.id;
  const begun = stage.steps.some((s) => done(s.key));
  const open = (key: string) => router.push({ pathname: "/sesion", params: { clave: key } });
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <Stack.Screen options={{ title: "" }} />
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: 24 }}>
        <Hero art={stage.art} title={stage.name} text={stage.why} />
        <View style={styles.column}>
          <Row title="Su cuadro" detail={piecesOf(canvasOf(stage, done))} onPress={() => router.push({ pathname: "/cuadro/[id]", params: { id: stage.id } })} />
          {stage.steps.map((step, i) => {
            const did = done(step.key);
            const now = step.key === following?.key;
            const state = did ? "Hecho" : now && current ? "Ahora" : "Pendiente";
            return (
              <Pressable key={step.key} accessibilityRole="button" accessibilityLabel={`Día ${i + 1}, ${step.title}. ${stepDetail(step)}. ${state}`} onPress={() => open(step.key)}
                style={({ pressed }) => [styles.day, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
                <View style={styles.words}>
                  <Txt variant="strong">{`${i + 1}. ${step.title}`}</Txt>
                  <Txt variant="small">{stepDetail(step)}</Txt>
                </View>
                <View style={styles.state}>
                  {did && <Icon name="check" color={theme.success} size={18} />}
                  <Txt variant={state === "Pendiente" ? "small" : "strong"} color={did ? theme.success : state === "Ahora" ? theme.mark : undefined} style={styles.stateText}>{state}</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        {following
          ? <Button onPress={() => { if (!current) choose(stage.id); open(following.key); }}>{begun ? "Seguir esta etapa" : current ? "Empezar" : "Ir a esta etapa"}</Button>
          : <Txt variant="strong" center>Etapa terminada. Toca un día para repetirlo.</Txt>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingTop: 12 },
  day: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: GUTTER, paddingVertical: 12, borderBottomWidth: 1.5 },
  words: { flex: 1, gap: 2 },
  state: { flexDirection: "row", alignItems: "center", gap: 6 },
  stateText: { fontSize: 17, lineHeight: 24 },
  foot: { paddingHorizontal: GUTTER, paddingTop: 12, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
