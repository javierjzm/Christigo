import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Button } from "@/components/button";
import { DailyCard } from "@/components/daily-card";
import { Icon } from "@/components/icon";
import { Medal, Picture } from "@/components/picture";
import { TabScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { ProfileCard } from "@/components/profile-card";
import { stepDetail, type Step } from "@/lib/profiles";
import { placeOf, type Stage } from "@/lib/route";
import { useRoute } from "@/lib/use-route";
import { GUTTER, OVER, useTheme } from "@/theme";

const read = (step: Step) => router.push({ pathname: "/historia", params: step.story });
const talk = (step: Step) => router.push({ pathname: "/paso", params: { clave: step.key } });

/** Lo primero que se ve: qué toca ahora, qué queda hecho y qué viene después. */
export default function RouteScreen() {
  const theme = useTheme();
  const { stages, done, next, count, today, halfway, proposals } = useRoute();
  const current = stages.find((s) => s.steps.some((step) => step.key === next?.key));
  /** Etapa abierta a mano. Sin tocar nada, la de ahora. */
  const [picked, setPicked] = useState<string | null>();
  const opened = picked === undefined ? current?.id : picked;
  const ended = stages.at(-1)!;
  return (
    <TabScreen title="Tu camino">
      <View style={styles.top}>
        {next ? <Now step={next} place={placeOf(stages, next.key)!.label} today={today} halfway={halfway} first={count === 0} /> : (
          <View style={styles.choose}>
            <Txt variant="title">{proposals.length ? `Has terminado «${ended.name}»` : "Has terminado todo el camino"}</Txt>
            <Txt>{proposals.length ? `Elige la etapa que viene${today ? ", hoy o cuando vuelvas" : ""}. Puedes cambiar de idea después.` : "Puedes releer lo que quieras, abrir la Biblia o seguir preguntando."}</Txt>
            {proposals.map((p) => <ProfileCard key={p.id} profile={p} />)}
            <Button kind="soft" onPress={() => router.navigate("/leer")}>{proposals.length ? "Ver todas" : "Ir a Leer"}</Button>
          </View>
        )}
        {count === 0 && <Txt>Cada paso son dos cosas: lees un pasaje corto y lo hablamos. A tu ritmo, nada caduca.</Txt>}
        <DailyCard compact />
      </View>
      <View>
        {stages.map((stage, i) => (
          <StageRows key={stage.id} stage={stage} number={i + 1} done={done} next={next} today={today} halfway={halfway} open={opened === stage.id} first={i === 0} last={!next && i === stages.length - 1}
            before={i > 0 && stages[i - 1].steps.every((s) => done(s.key))} toggle={() => setPicked(opened === stage.id ? null : stage.id)} />
        ))}
        {next && (
          <Pressable accessibilityRole="button" accessibilityLabel="Después eliges tú. Ver historias y recorridos" onPress={() => router.navigate("/leer")}
            style={({ pressed }) => [styles.row, styles.stage, pressed && { backgroundColor: theme.press }]}>
            <View style={[styles.rail, styles.stageRail]}>
              <View style={[styles.line, styles.stageUpper, { backgroundColor: theme.line }]} />
              <View style={[styles.medal, { backgroundColor: theme.page, borderColor: theme.ringDone }]}><Icon name="story" color={theme.muted} size={22} /></View>
            </View>
            <View style={[styles.words, styles.stageWords]}>
              <Txt variant="heading" accessibilityRole="text">Después eliges tú</Txt>
              <Txt variant="small">{`Por ejemplo, ${proposals.map((p) => p.name).join(" o ") || "algo de Leer"}.`}</Txt>
            </View>
            <View style={styles.chevron}><Icon name="forward" color={theme.muted} size={18} /></View>
          </Pressable>
        )}
      </View>
      <View style={styles.foot}>
        <Txt variant="small">Los primeros pasos y las propuestas salen de tus respuestas. Si las cambias, los pasos que ya has empezado se quedan como están.</Txt>
        <Button kind="soft" onPress={() => router.push("/respuestas")}>Cambiar mis respuestas</Button>
      </View>
    </TabScreen>
  );
}

function Now({ step, place, today, halfway, first }: { step: Step; place: string; today: boolean; halfway: boolean; first: boolean }) {
  // Con el teléfono tumbado se recorta el cuadro para que el botón quepa sin desplazarse.
  const low = useWindowDimensions().height < 500;
  const rest = today && !halfway;
  return (
    <View style={[styles.now, low && { minHeight: 0 }]}>
      <Picture art={step.art} />
      {/* La sombra va pegada al texto: se lee igual sobre un cuadro claro y con la letra grande. */}
      <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.62)"]} style={styles.fade} />
      <LinearGradient colors={["rgba(0,0,0,0.62)", "rgba(0,0,0,0.86)"]} style={styles.nowBody}>
        <View style={styles.nowWords}>
          <Txt variant="strong" color={OVER.ink}>{rest ? "Por hoy ya está. Lo siguiente:" : place}</Txt>
          <Txt variant="title" color={OVER.ink}>{step.title}</Txt>
          <Txt color={OVER.ink}>{halfway ? "Ya lo has leído. Falta hablarlo." : stepDetail(step)}</Txt>
        </View>
        <Button kind={rest ? "white" : "main"} onPress={() => (halfway ? talk(step) : read(step))}>{halfway ? "Hablarlo" : rest ? "Seguir leyendo" : first ? "Empezar" : "Leer este paso"}</Button>
      </LinearGradient>
    </View>
  );
}

type RowsProps = { stage: Stage; number: number; done: (key: string) => boolean; next?: Step; today: boolean; halfway: boolean; open: boolean; first: boolean; last: boolean; before: boolean; toggle: () => void };

/** Una etapa y sus pasos, unidos por el mismo hilo rojo que une los versículos de una respuesta. */
function StageRows({ stage, number, done, next, today, halfway, open: opened, first, last, before, toggle }: RowsProps) {
  const theme = useTheme();
  const made = stage.steps.filter((s) => done(s.key)).length;
  const whole = made === stage.steps.length;
  const state = whole ? "Terminada" : `${made} de ${stage.steps.length} pasos`;
  const thread = (on: boolean) => ({ backgroundColor: on ? theme.ring : theme.line });
  return (
    <>
      <Pressable accessibilityRole="button" aria-expanded={opened} accessibilityLabel={`Etapa ${number}, ${stage.name}. ${state}. ${stage.why}`}
        onPress={toggle} style={({ pressed }) => [styles.row, styles.stage, pressed && { backgroundColor: theme.press }]}>
        <View style={[styles.rail, styles.stageRail]}>
          {!first && <View style={[styles.line, styles.stageUpper, thread(before)]} />}
          {(opened || !last) && <View style={[styles.line, styles.stageLower, thread(opened ? done(stage.steps[0].key) : whole)]} />}
          <View style={[styles.medal, { backgroundColor: theme.page, borderColor: whole || stage.steps.some((s) => s.key === next?.key) ? theme.ring : theme.ringDone }]}><Medal art={stage.art} size={46} /></View>
        </View>
        <View style={[styles.words, styles.stageWords]}>
          <Txt variant="heading" accessibilityRole="text">{`${number}. ${stage.name}`}</Txt>
          <Txt variant="small">{state}</Txt>
          {opened && <Txt style={styles.why}>{stage.why}</Txt>}
        </View>
        <View style={styles.chevron}><Icon name={opened ? "up" : "down"} color={theme.muted} size={18} /></View>
      </Pressable>
      {opened && stage.steps.map((step, i) => {
        const did = done(step.key);
        const now = step.key === next?.key;
        const after = stage.steps[i + 1];
        return (
          <Pressable key={step.key} accessibilityRole="button" accessibilityLabel={`Paso ${i + 1}, ${step.title}, ${stepDetail(step)}. ${did ? "Hecho" : now ? halfway ? "Leído, falta hablarlo" : today ? "Es el siguiente" : "Es el que toca ahora" : "Pendiente"}`}
            onPress={() => (now && halfway ? talk(step) : read(step))} style={({ pressed }) => [styles.row, styles.step, pressed && { backgroundColor: theme.press }]}>
            <View style={styles.rail}>
              <View style={[styles.line, styles.upper, thread(did)]} />
              {(after || !last) && <View style={[styles.line, styles.lower, thread(after ? done(after.key) : whole)]} />}
              <View style={[styles.node, { backgroundColor: did ? theme.red : theme.page, borderColor: did || now ? theme.ring : theme.ringDone, borderWidth: now ? 3.5 : 1.5 }]}>
                {did ? <Icon name="check" color={theme.onRed} size={17} /> : <Txt variant="strong" color={now ? theme.ink : theme.muted} maxFontSizeMultiplier={1.2} style={styles.number}>{i + 1}</Txt>}
              </View>
            </View>
            <View style={styles.words}>
              <Txt variant="strong">{step.title}</Txt>
              <Txt variant="small">{stepDetail(step)}</Txt>
            </View>
            {now && <Txt variant="strong" color={theme.mark}>{halfway ? "Hablarlo" : today ? "Siguiente" : "Ahora"}</Txt>}
          </Pressable>
        );
      })}
    </>
  );
}

const RAIL = 56;
const styles = StyleSheet.create({
  top: { paddingHorizontal: GUTTER, gap: 14, paddingBottom: 14 },
  now: { minHeight: 300, borderRadius: 22, overflow: "hidden", justifyContent: "flex-end", backgroundColor: OVER.onLabel },
  fade: { height: 70 },
  nowBody: { paddingHorizontal: 17, paddingBottom: 17, gap: 14 },
  nowWords: { gap: 3 },
  choose: { gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: GUTTER },
  // La medalla queda a la altura del nombre, esté la etapa abierta o cerrada: su centro, a 42 del borde.
  stage: { minHeight: 84, alignItems: "flex-start" },
  stageRail: { justifyContent: "flex-start", paddingTop: 14 },
  stageUpper: { top: 0, height: 42 },
  stageLower: { top: 42, bottom: 0 },
  stageWords: { paddingTop: 18 },
  chevron: { paddingTop: 33 },
  step: { minHeight: 66 },
  rail: { width: RAIL, alignSelf: "stretch", alignItems: "center", justifyContent: "center" },
  line: { position: "absolute", left: RAIL / 2 - 1.5, width: 3 },
  upper: { top: 0, bottom: "50%" },
  lower: { top: "50%", bottom: 0 },
  medal: { width: 56, height: 56, borderRadius: 28, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  node: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  number: { fontSize: 15, lineHeight: 19 },
  words: { flex: 1, paddingVertical: 10, gap: 1 },
  why: { paddingTop: 4 },
  foot: { paddingHorizontal: GUTTER, paddingTop: 22, gap: 12 },
});
