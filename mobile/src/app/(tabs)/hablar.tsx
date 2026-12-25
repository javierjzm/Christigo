import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Chat, Message, useStepIdeas } from "@/components/chat";
import { IconButton } from "@/components/icon-button";
import { Row } from "@/components/row";
import { TabHead } from "@/components/screen";
import { TailoredRows } from "@/components/tailored-rows";
import { Txt } from "@/components/text";
import { Prepared } from "@/components/thread";
import { MESSAGES_PER_DAY } from "@/data/plans";
import { QUESTIONS } from "@/data/questions";
import { formatRef } from "@/lib/bible";
import { relativeDay } from "@/lib/dates";
import { usePrices } from "@/lib/offer";
import { stepByKey } from "@/lib/steps";
import { useConversations, useMe, useMemories, usePremium } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { useTalk } from "@/lib/talk";
import { useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

/** Preguntar a la IA. Sin Premium se enseña un ejemplo entero y lo que cuesta. */
export default function TalkScreen() {
  const theme = useTheme();
  return (
    <SafeAreaView edges={{ bottom: true }} style={[styles.fill, { backgroundColor: theme.page }]}>
      {usePremium() ? <Asking /> : <Sample />}
    </SafeAreaView>
  );
}

function Asking() {
  const talk = useTalk();
  const { next } = useRoute();
  const step = (talk.topic ? stepByKey(talk.topic) : undefined) ?? next;
  const ideas = useStepIdeas(step?.key);
  const started = talk.items.length > 0;
  return (
    <Chat
      head={(
        <>
          <TabHead title="Preguntar" />
          {started && <View style={styles.again}><IconButton icon="compose" word="Empezar otra conversación" onPress={talk.reset} /></View>}
        </>
      )}
      intro={<Txt>Pregunta lo que quieras de la Biblia. Verás de qué versículos sale cada respuesta.</Txt>}
      starts={ideas}
      below={<Past />}
      startsTitle={step && `Sobre «${step.title}», ${formatRef(step.ref)}`}
    />
  );
}

/** Lo que ya hay de otros días: lecturas a medida, conversaciones y recuerdos. */
function Past() {
  const profile = useMe().data?.profile;
  const consent = profile?.chatConsent ?? false;
  const remembered = useMemories().data?.length;
  const list = useConversations(consent).data ?? [];
  const talk = useTalk();
  return (
    <View style={styles.past}>
      <TailoredRows ask />
      {list.length > 0 && <Txt variant="heading" style={[styles.pastTitle, styles.apart]}>Tus conversaciones</Txt>}
      {list.slice(0, 3).map((c) => <Row key={c.id} title={c.title} detail={[c.ref && formatRef(c.ref), relativeDay(c.updatedAt)].filter(Boolean).join(", ")} onPress={() => talk.open(c.id)} />)}
      {list.length > 0 && <Row title="Ver todas o borrar" onPress={() => router.push("/conversaciones")} />}
      <Txt variant="heading" style={[styles.pastTitle, styles.apart]}>Lo que recuerdo de ti</Txt>
      <Row title={!profile?.memoryConsent ? "Ahora no recuerdo nada" : remembered ? "Ver, corregir o borrar" : "Todavía nada"} detail={profile?.memoryConsent ? undefined : "Puedes permitirme recordar lo que me cuentas."}
        value={remembered ? (remembered === 1 ? "1 frase" : `${remembered} frases`) : undefined} onPress={() => router.push("/recuerdos")} />
    </View>
  );
}

function Sample() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { answers } = useReader();
  const saved = useMe().data?.profile?.chatConsent ?? false;
  const example = QUESTIONS[0];
  const price = usePrices();
  return (
    <View style={[styles.fill, { paddingTop: insets.top }]}>
      <TabHead title="Preguntar" />
      <ScrollView contentContainerStyle={styles.sample}>
        <View style={styles.pad}>
          <Txt>Con Premium preguntas lo que quieras de la Biblia y ves de qué versículos sale cada respuesta. También te preparo lecturas según lo que me cuentes. Este ejemplo ya está preparado y tiene la misma forma que las respuestas de la IA.</Txt>
        </View>
        <Message item={{ key: "ejemplo", kind: "me", text: example.text }} answers={answers} writing={false} />
        <Prepared id={example.id} answers={answers} />
        {saved && <TailoredRows />}
        {saved && <Row title="Tus conversaciones" detail="Puedes releerlas o borrarlas" onPress={() => router.push("/conversaciones")} />}
      </ScrollView>
      <View style={[styles.offer, { borderColor: theme.line }]}>
        <Txt variant="small" center>{`${MESSAGES_PER_DAY} preguntas al día. ${price.month} o ${price.year}.`}</Txt>
        <Button onPress={() => router.push("/premium")}>Ver Premium</Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  again: { paddingHorizontal: 7, alignItems: "flex-start" },
  // Las filas llegan de borde a borde.
  past: { marginHorizontal: -GUTTER, paddingTop: 8 },
  apart: { paddingTop: 26 },
  pastTitle: { paddingHorizontal: GUTTER, paddingBottom: 4 },
  sample: { gap: 26, paddingBottom: 24, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  pad: { paddingHorizontal: GUTTER },
  offer: { borderTopWidth: 1.5, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: 12, gap: 8, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
