import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Chat, Turn, useGeneralIdeas } from "@/components/chat";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { Row } from "@/components/row";
import { RISE } from "@/components/tab-bar";
import { TailoredRows } from "@/components/tailored-rows";
import { Txt } from "@/components/text";
import { DEBATES } from "@/data/debates";
import { MESSAGES_PER_DAY } from "@/data/plans";
import { formatRef } from "@/lib/bible";
import { relativeDay } from "@/lib/dates";
import { dayQuestion } from "@/lib/day-question";
import { usePrices } from "@/lib/offer";
import { useConversations, useMe, usePremium } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { stepByKey } from "@/lib/steps";
import { useTalk, type Item } from "@/lib/talk";
import { useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

/** Preguntar, lo principal de la app: una sala roja, distinta de todo lo demás. Sin Premium, un ejemplo entero y lo que cuesta. */
export default function TalkScreen() {
  const premium = usePremium();
  const focused = useIsFocused();
  // Si el plan termina a mitad de una pregunta, la sala sigue abierta: ahí se explica y la pregunta espera.
  const waiting = useTalk().blocked?.reason === "premium";
  return (
    <>
      {focused && <StatusBar style="light" />}
      {premium || waiting ? <Asking /> : <Sample />}
    </>
  );
}

const Title = () => {
  const theme = useTheme();
  return <Txt variant="display" color={theme.onRoom} style={styles.title}>¿Qué te preguntas?</Txt>;
};

function Asking() {
  const theme = useTheme();
  const talk = useTalk();
  const ideas = useGeneralIdeas();
  const started = talk.items.length > 0 || talk.status === "loading" || talk.failure !== null;
  return (
    <Chat
      head={started && <View style={styles.again}><IconButton icon="back" word="Hacer otra pregunta" color={theme.onRoom} onPress={talk.reset} /></View>}
      intro={<Title />}
      first={<DayQuestion />}
      starts={ideas}
      below={<Past />}
      bottom={RISE + 4}
    />
  );
}

/** La pregunta de hoy, unida a la lectura del día. Ya está contestada: no gasta IA. Sin Premium se ve la pregunta, no la respuesta. */
function DayQuestion() {
  const theme = useTheme();
  const talk = useTalk();
  const premium = usePremium();
  const { current } = useRoute();
  const found = dayQuestion(current?.key, talk.items);
  if (!found) return null;
  const title = stepByKey(found.step)!.title;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Pregunta de hoy${premium ? "" : ", con Premium"}. ${found.text}`}
      onPress={() => { if (premium) talk.askStep(found.step, found.n); else router.push("/premium"); }}
      style={({ pressed }) => [styles.day, { backgroundColor: theme.page }, pressed && styles.pressed]}>
      <View style={styles.fill}>
        <Txt variant="small">{premium ? `Pregunta de hoy, sobre «${title}»` : "Pregunta de hoy, con Premium"}</Txt>
        <Txt variant="heading" accessibilityRole="text">{found.text}</Txt>
      </View>
      <Icon name={premium ? "forward" : "lock"} color={theme.ink} size={premium ? 18 : 22} />
    </Pressable>
  );
}

/** Lo que ya hay de otros días: lecturas a medida y conversaciones. */
function Past() {
  const consent = useMe().data?.profile?.chatConsent ?? false;
  const list = useConversations(consent).data ?? [];
  const talk = useTalk();
  return (
    <>
      <TailoredRows ask />
      {list.length > 0 && <Txt variant="heading" style={styles.pastTitle}>Tus conversaciones</Txt>}
      {list.slice(0, 3).map((c) => <Row key={c.id} title={c.title} detail={[c.ref && formatRef(c.ref), relativeDay(c.updatedAt)].filter(Boolean).join(", ")} onPress={() => talk.open(c.id)} />)}
      {list.length > 0 && <Row title="Ver todas o borrar" onPress={() => router.push("/conversaciones")} />}
    </>
  );
}

const EXAMPLE = DEBATES[0];
const SAMPLE: Item[] = [{ key: "pregunta", kind: "me", text: EXAMPLE.text }, { key: "respuesta", kind: "prepared", id: EXAMPLE.id }];

function Sample() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { answers } = useReader();
  const saved = useMe().data?.profile?.chatConsent ?? false;
  const price = usePrices();
  return (
    <View style={[styles.fill, { paddingTop: insets.top, backgroundColor: theme.room }]}>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.sample}>
        <View style={styles.pad}>
          <Title />
          <Txt color={theme.onRoom}>{`Con Premium haces hasta ${MESSAGES_PER_DAY} preguntas al día sobre la Biblia y la fe, también si dudas. Ves de qué versículos sale cada respuesta y puedes discutirla.`}</Txt>
          <DayQuestion />
          <Txt variant="strong" color={theme.onRoom} style={styles.example}>Así responde. Este ejemplo está entero:</Txt>
        </View>
        <Turn items={SAMPLE} answers={answers} share>
          {saved && <TailoredRows />}
          {saved && <Row title="Tus conversaciones" detail="Puedes releerlas o borrarlas" onPress={() => router.push("/conversaciones")} />}
        </Turn>
      </ScrollView>
      <View style={{ backgroundColor: theme.page }}>
        <View style={[styles.offer, { borderColor: theme.line }]}>
          <Txt variant="small" center>{`${price.month} o ${price.year}`}</Txt>
          <Button onPress={() => router.push("/premium")}>Ver Premium</Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pressed: { opacity: 0.85 },
  title: { fontSize: 42, lineHeight: 45, letterSpacing: -1, paddingBottom: 4 },
  again: { paddingHorizontal: 7, alignItems: "flex-start" },
  day: { borderRadius: 22, paddingHorizontal: 18, paddingVertical: 15, flexDirection: "row", alignItems: "center", gap: 14 },
  pastTitle: { paddingHorizontal: GUTTER, paddingTop: 26, paddingBottom: 4 },
  sample: { flexGrow: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  pad: { paddingHorizontal: GUTTER, paddingTop: 14, gap: 16 },
  example: { paddingTop: 6 },
  offer: { borderTopWidth: 1.5, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: RISE + 6, gap: 8, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
