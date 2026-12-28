import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Bar } from "@/components/bar";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { Landscape } from "@/components/landscape";
import { Medal } from "@/components/picture";
import { Row } from "@/components/row";
import { TabScreen } from "@/components/screen";
import { TailoredRows } from "@/components/tailored-rows";
import { Txt } from "@/components/text";
import { usePlace } from "@/lib/cards";
import { placeOf, type Part, type Stage } from "@/lib/route";
import { useRoute } from "@/lib/use-route";
import { GUTTER, useTheme } from "@/theme";

type Done = (key: string) => boolean;
const daysOf = (stages: Stage[], done: Done) => {
  const steps = stages.flatMap((s) => s.steps);
  return { made: steps.filter((s) => done(s.key)).length, all: steps.length };
};
const days = (n: number) => (n === 1 ? "1 día" : `${n} días`);
const inWords = ({ made, all }: { made: number; all: number }) => (made ? `${made} de ${days(all)}` : days(all));

/** Todo el viaje como una tira de paisajes: quien camina está en la parte que toca. */
export default function JourneyScreen() {
  const { parts, done, next, count, total, today } = useRoute();
  const place = usePlace();
  const now = next && placeOf(parts, next.key);
  // Lo que la persona ha abierto o cerrado. Sin tocar nada, solo está abierta la parte en la que va.
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const half = next && place?.key === next.key && place.part > 1;
  const rest = today && !half;
  return (
    <TabScreen title="Tu viaje">
      <View style={styles.total}>
        <Txt variant="strong">{`${count} de ${total} días hechos`}</Txt>
        <Bar value={count / total} />
        {next && now ? (
          <>
            <Txt>{`${rest ? "Por hoy está hecho. Mañana" : count || half ? "Ahora toca" : "Empiezas con"}: «${next.title}»`}</Txt>
            <Button kind={rest ? "soft" : "main"} onPress={() => router.push("/sesion")}>{rest ? "Seguir leyendo hoy" : count || half ? "Seguir" : "Empezar"}</Button>
          </>
        ) : <Txt>Has terminado el viaje. Puedes repetir la etapa que quieras.</Txt>}
      </View>
      {parts.map((part) => {
        const here = part.id === now?.part.id;
        const open = picked[part.id] ?? here;
        const sum = daysOf(part.stages, done);
        const whole = sum.made === sum.all;
        return (
          <View key={part.id} style={styles.part}>
            <Landscape part={part.id} name={part.name} here={here} whole={whole} open={open} onPress={() => setPicked({ ...picked, [part.id]: !open })}
              state={here ? `Estás aquí, ${sum.made} de ${days(sum.all)}` : whole ? "Hecho" : inWords(sum)} />
            {open && <Stages part={part} done={done} current={now?.stage.id} />}
          </View>
        );
      })}
      <View style={styles.more}>
        <Row title="Tus cuadros" detail="Cada etapa es un cuadro. Mira los que has pintado." onPress={() => router.push("/cuadros")} />
      </View>
      <TailoredRows space />
    </TabScreen>
  );
}

/** Las etapas de una parte. Se puede entrar en cualquiera. */
function Stages({ part, done, current }: { part: Part; done: Done; current?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.stages}>
      <Txt style={styles.about}>{part.about}</Txt>
      {part.stages.map((stage) => {
        const sum = daysOf([stage], done);
        const state = sum.made === sum.all ? "Hecho" : stage.id === current ? "Ahora" : sum.made ? "Empezado" : "Pendiente";
        return (
          <Pressable key={stage.id} accessibilityRole="button" accessibilityLabel={`${stage.name}. ${state}. ${inWords(sum)}`} onPress={() => router.push({ pathname: "/etapa/[id]", params: { id: stage.id } })}
            style={({ pressed }) => [styles.stage, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
            <Medal art={stage.art} size={56} />
            <View style={styles.words}>
              <Txt variant="strong">{stage.name}</Txt>
              <View style={styles.state}>
                {state === "Hecho" && <Icon name="check" color={theme.success} size={18} />}
                <Txt variant={state === "Ahora" ? "strong" : "small"} color={state === "Ahora" ? theme.mark : state === "Hecho" ? theme.success : undefined}>{state === "Hecho" ? "Hecho" : `${state}, ${inWords(sum)}`}</Txt>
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
  total: { paddingHorizontal: GUTTER, gap: 10, paddingBottom: 18 },
  part: { paddingBottom: 4 },
  stages: { paddingBottom: 18 },
  about: { paddingHorizontal: GUTTER, paddingTop: 14, paddingBottom: 6 },
  stage: { minHeight: 84, flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: GUTTER, paddingVertical: 12, borderBottomWidth: 1.5 },
  words: { flex: 1, gap: 2 },
  state: { flexDirection: "row", alignItems: "center", gap: 6 },
  more: { paddingTop: 14 },
});
