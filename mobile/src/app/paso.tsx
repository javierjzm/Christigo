import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ScrollView, StyleSheet, View, type TextInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Chat, useStepIdeas } from "@/components/chat";
import { Hero } from "@/components/hero";
import { IconButton } from "@/components/icon-button";
import { Medal } from "@/components/picture";
import { Txt } from "@/components/text";
import { Toast } from "@/components/toast";
import { focusOn } from "@/lib/access";
import { formatRef } from "@/lib/bible";
import { stepByKey, type Step } from "@/lib/profiles";
import { isWhole, placeOf } from "@/lib/route";
import { useTalk } from "@/lib/talk";
import { useFinishStep, useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const leave = () => router.dismissTo("/camino");

/** Segunda mitad de un paso: hablar de lo leído. Se cierra cuando la persona quiere. */
export default function StepScreen() {
  const theme = useTheme();
  const step = stepByKey(useLocalSearchParams<{ clave?: string }>().clave ?? "");
  const [ended, setEnded] = useState(false);
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <StatusBar style={ended || theme.scheme === "dark" ? "light" : "dark"} />
      {!step ? <View style={styles.missing}><Txt variant="heading" center>Este paso no existe.</Txt><Button onPress={leave}>Volver al camino</Button></View>
        : ended ? <Ended step={step} /> : <Talking step={step} end={() => setEnded(true)} />}
      <Toast />
    </View>
  );
}

function Talking({ step, end }: { step: Step; end: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const talk = useTalk();
  const finish = useFinishStep();
  const { stages } = useRoute();
  const ideas = useStepIdeas(step.key);
  const begin = useEffectEvent(() => talk.begin(step.key));
  useEffect(() => { begin(); }, [step.key]);
  const answered = talk.items.some((i) => i.kind !== "me");
  return (
    <Chat
      inStep starts={ideas} bottom={insets.bottom}
      head={(
        <View style={styles.head}>
          <Medal art={step.art} size={42} />
          <View style={styles.fill}>
            <Txt variant="strong" accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={1.4}>{step.title}</Txt>
            <Txt variant="small" numberOfLines={2} maxFontSizeMultiplier={1.4}>{placeOf(stages, step.key)?.label ?? formatRef(step.ref)}</Txt>
          </View>
          <IconButton icon="story" label="Volver a leer el pasaje" onPress={() => router.replace({ pathname: "/historia", params: step.story })} />
          <IconButton icon="close" label="Cerrar y seguir en otro momento" onPress={leave} />
        </View>
      )}
      intro={(
        <View style={styles.intro}>
          <Txt variant="title">{`Has leído ${formatRef(step.ref)}`}</Txt>
          {step.note && <Txt variant="reading">{step.note}</Txt>}
          <Txt color={theme.muted}>Pregunta lo que no haya quedado claro, o termina aquí.</Txt>
        </View>
      )}
      foot={<Button kind={answered ? "main" : "soft"} onPress={() => { finish(step.key); talk.reset(); end(); }}>Terminar el paso</Button>}
    />
  );
}

/** El paso, cerrado: qué llevarse y qué viene. Lo primero es poder parar. */
function Ended({ step }: { step: Step }) {
  const insets = useSafeAreaInsets();
  const { stages, done, next } = useRoute();
  const title = useRef<TextInstance>(null);
  useEffect(() => focusOn(title), []);
  const place = placeOf(stages, step.key);
  const left = place ? place.stage.steps.filter((s) => !done(s.key)).length : 0;
  const whole = place && isWhole(place.stage, done);
  return (
    <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={[styles.ended, { paddingBottom: insets.bottom + 20 }]}>
      <Hero art={step.art} title={whole ? "Etapa terminada" : "Paso hecho"} text={whole ? place.stage.name : place ? `${left === 1 ? "Queda 1 paso" : `Quedan ${left} pasos`} de ${place.stage.name}.` : undefined} titleRef={title} />
      <View style={styles.words}>
        {step.question && (
          <>
            <Txt variant="heading">Para llevarte</Txt>
            <Txt variant="reading">{step.question}</Txt>
          </>
        )}
        <Txt>{next ? "Por hoy es suficiente. El camino te espera donde lo dejas." : "Por hoy es suficiente. Cuando quieras, eliges la etapa que viene."}</Txt>
      </View>
      <View style={styles.actions}>
        <Button onPress={leave}>{next ? "Volver al camino" : "Elegir la siguiente etapa"}</Button>
        {next && <Button kind="soft" onPress={() => router.replace({ pathname: "/historia", params: next.story })}>{`Seguir con «${next.title}»`}</Button>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20, padding: 30 },
  head: { flexDirection: "row", alignItems: "center", gap: 11, minHeight: 60, paddingLeft: GUTTER, paddingRight: 6, paddingVertical: 6 },
  intro: { gap: 10 },
  ended: { flexGrow: 1 },
  words: { flexGrow: 1, padding: GUTTER, paddingTop: 24, gap: 10, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  actions: { paddingHorizontal: GUTTER, paddingTop: 16, gap: 10, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
