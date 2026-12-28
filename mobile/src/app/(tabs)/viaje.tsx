import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Bar } from "@/components/bar";
import { Icon } from "@/components/icon";
import { Medal } from "@/components/picture";
import { Row } from "@/components/row";
import { TabScreen } from "@/components/screen";
import { TailoredRows } from "@/components/tailored-rows";
import { Txt } from "@/components/text";
import { placeOf, type Part, type Stage } from "@/lib/route";
import { useRoute } from "@/lib/use-route";
import { GUTTER, useTheme } from "@/theme";

const daysOf = (stages: Stage[], done: (key: string) => boolean) => {
  const steps = stages.flatMap((s) => s.steps);
  return { made: steps.filter((s) => done(s.key)).length, all: steps.length };
};
const inWords = ({ made, all }: { made: number; all: number }) => (made === all ? `${all === 1 ? "1 día hecho" : `${all} días hechos`}` : made ? `${made} de ${all} días` : all === 1 ? "1 día" : `${all} días`);

/** Todo el viaje a la vista: cuánto se lleva, en qué parte se está y qué hay en cada una. */
export default function JourneyScreen() {
  const { parts, done, next, count, total } = useRoute();
  const now = next && placeOf(parts, next.key);
  return (
    <TabScreen title="Tu viaje">
      <View style={styles.total}>
        <Txt variant="strong">{`${count} de ${total} días hechos`}</Txt>
        <Bar value={count / total} />
        <Txt>Toca una etapa para ver sus lecturas o empezar por ella.</Txt>
      </View>
      <Row title="Tus cuadros" detail="Cada etapa es un cuadro. Mira los que has pintado." onPress={() => router.push("/cuadros")} />
      <TailoredRows space />
      {parts.map((part, i) => <PartBlock key={part.id} part={part} number={i} done={done} current={now?.stage.id} />)}
    </TabScreen>
  );
}

function PartBlock({ part, number, done, current }: { part: Part; number: number; done: (key: string) => boolean; current?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.part}>
      <View style={styles.name}>
        <Txt variant="title">{number ? `${number}. ${part.name}` : part.name}</Txt>
        <Txt>{part.about}</Txt>
        {part.stages.length > 1 && <Txt variant="strong">{inWords(daysOf(part.stages, done))}</Txt>}
      </View>
      {part.stages.map((stage) => {
        const days = daysOf([stage], done);
        const state = days.made === days.all ? "Hecho" : stage.id === current ? "Ahora" : days.made ? "Empezado" : "Pendiente";
        return (
          <Pressable key={stage.id} accessibilityRole="button" accessibilityLabel={`${stage.name}. ${state}. ${inWords(days)}`} onPress={() => router.push({ pathname: "/etapa/[id]", params: { id: stage.id } })}
            style={({ pressed }) => [styles.stage, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
            <Medal art={stage.art} size={56} />
            <View style={styles.words}>
              <Txt variant="strong">{stage.name}</Txt>
              <View style={styles.state}>
                {state === "Hecho" && <Icon name="check" color={theme.success} size={18} />}
                <Txt variant={state === "Ahora" ? "strong" : "small"} color={state === "Ahora" ? theme.mark : state === "Hecho" ? theme.success : undefined}>{state === "Hecho" ? "Hecho" : `${state}, ${inWords(days)}`}</Txt>
              </View>
            </View>
            <Icon name="forward" color={theme.muted} size={18} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  total: { paddingHorizontal: GUTTER, gap: 8, paddingBottom: 6 },
  part: { paddingTop: 26 },
  name: { paddingHorizontal: GUTTER, gap: 5, paddingBottom: 6 },
  stage: { minHeight: 84, flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: GUTTER, paddingVertical: 12, borderBottomWidth: 1.5 },
  words: { flex: 1, gap: 2 },
  state: { flexDirection: "row", alignItems: "center", gap: 6 },
});
