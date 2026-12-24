import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";
import { Button } from "@/components/button";
import { Chat, Starts, useGeneralIdeas, useStepIdeas } from "@/components/chat";
import { IconButton } from "@/components/icon-button";
import { Medal } from "@/components/picture";
import { Txt } from "@/components/text";
import type { Answers } from "@/data/quiz";
import { formatRef } from "@/lib/bible";
import { stepByKey } from "@/lib/profiles";
import { useReader } from "@/lib/reader";
import { placeOf } from "@/lib/route";
import { useTalk } from "@/lib/talk";
import { useDaily } from "@/lib/use-daily";
import { useRoute } from "@/lib/use-route";
import { GUTTER, useTheme } from "@/theme";

const GREETING: Record<NonNullable<Answers["motive"]>, string> = {
  entender: "Quieres entender la Biblia.",
  momento: "Aquí puedes ir despacio.",
  dudas: "Vienes con dudas, y aquí caben.",
  habito: "Quieres leer más a menudo.",
  curiosidad: "Vienes con curiosidad.",
};

/** Preguntar parte del pasaje que toca, y deja sitio para cualquier otra pregunta. */
export default function TalkScreen() {
  const theme = useTheme();
  const talk = useTalk();
  const { motive } = useReader().answers;
  const { stages, next, halfway } = useRoute();
  const step = (talk.topic ? stepByKey(talk.topic) : undefined) ?? next;
  const place = step && placeOf(stages, step.key);
  const ofStep = useStepIdeas(step?.key);
  const general = useGeneralIdeas(4);
  const daily = useDaily().step.key;
  const started = talk.items.length > 0;
  return (
    <SafeAreaView edges={{ bottom: true }} style={[styles.fill, { backgroundColor: theme.page }]}>
      <Chat
        head={(
          <View style={styles.head}>
            <Txt variant="display" style={styles.fill}>Preguntar</Txt>
            {started && <IconButton icon="compose" label="Empezar otra conversación" onPress={talk.reset} />}
          </View>
        )}
        intro={(
          <>
            <Txt variant="reading">{`${motive ? `${GREETING[motive]} ` : ""}Pregúntame lo que quieras de la Biblia. Te enseño de qué versículos sale cada respuesta.`}</Txt>
            {step && (
              <View style={[styles.step, { backgroundColor: theme.panel }]}>
                <View style={styles.what}>
                  <Medal art={step.art} size={52} />
                  <View style={styles.fill}>
                    <Txt variant="small">{place?.label ?? (step.key === daily ? "Versículo de hoy" : "Lo último que has abierto")}</Txt>
                    <Txt variant="heading">{step.title}</Txt>
                    <Txt variant="small">{formatRef(step.ref)}</Txt>
                  </View>
                </View>
                <Starts ideas={ofStep} on={theme.page} />
                <View style={styles.pair}>
                  <Button small kind="text" onPress={() => talk.setQuote(step.ref)}>Escribir otra</Button>
                  <Button small kind="text" onPress={() => router.push({ pathname: "/historia", params: step.story })}>Leer el pasaje</Button>
                </View>
              </View>
            )}
            <Txt variant="heading">{step ? "Otras preguntas" : "Para empezar"}</Txt>
          </>
        )}
        starts={general}
        foot={started && halfway && talk.topic === next?.key && <Button kind="soft" onPress={() => router.push({ pathname: "/paso", params: { clave: next!.key } })}>Volver al paso y terminarlo</Button>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", minHeight: 56, paddingLeft: GUTTER, paddingRight: 8, paddingTop: 4 },
  step: { borderRadius: 22, padding: 16, paddingBottom: 8, gap: 14 },
  what: { flexDirection: "row", alignItems: "center", gap: 13 },
  pair: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 14 },
});
