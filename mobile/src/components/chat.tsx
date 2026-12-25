import { router } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dimensions, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance, type TextInputInstance, type ViewInstance } from "react-native";
import { useKeyboardState, useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, { FadeInDown, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./button";
import { ChatConsent } from "./chat-consent";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Medal } from "./picture";
import { Failure, Loading } from "./state";
import { Txt } from "./text";
import { Thinking } from "./thinking";
import { Answer, Prepared } from "./thread";
import { MESSAGES_PER_DAY } from "@/data/plans";
import { QUESTIONS } from "@/data/questions";
import type { Answers } from "@/data/quiz";
import { TALKS } from "@/data/talks";
import { announce } from "@/lib/access";
import { artOf } from "@/lib/art";
import { formatRef } from "@/lib/bible";
import { stepByKey } from "@/lib/profiles";
import { useMe, usePremium } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { errorText } from "@/lib/server";
import { useTalk, type Item } from "@/lib/talk";
import { fonts, GUTTER, MAX_WIDTH, useTheme } from "@/theme";

/** Seguimientos tras una respuesta. El primero ataja lo que suele frenar a la persona. */
const FOLLOW: Partial<Record<NonNullable<Answers["obstacle"]>, string>> = {
  lenguaje: "Explícame las palabras antiguas",
  inicio: "¿Qué leo después de esto?",
  choque: "¿Qué parte de esto es polémica?",
  creer: "¿Qué se sabe de esto por la historia?",
  tiempo: "Dímelo en una frase",
};
const follow = (answers: Answers) => [FOLLOW[answers.obstacle ?? "nada"] ?? "Explícamelo más sencillo", "¿Qué pasa antes y después?", "¿Quién lo escribió y para quién?"];

/** Para empezar a hablar de un pasaje cualquiera. */
const OPENERS = ["¿Qué quiere decir?", "¿Qué pasa antes y después?", "¿Cómo se nota esto en un día normal?"];

export type Idea = { text: string; go: () => void };
type Props = {
  head: ReactNode;
  /** Lo que se ve antes de la primera pregunta. */
  intro: ReactNode;
  /** Las preguntas con que empezar, bajo la introducción. */
  starts: Idea[];
  /** En un paso, la introducción sigue arriba al hablar y solo se sugiere sobre su pasaje. */
  inStep?: boolean;
  /** Bajo el campo de texto. Desaparece al escribir. */
  foot?: ReactNode;
  /** Margen de abajo cuando no hay teclado. */
  bottom?: number;
};

/** Preguntas de un paso que aún no se han hecho. */
export function useStepIdeas(step: string | null | undefined): Idea[] {
  const talk = useTalk();
  if (!step) return [];
  const used = talk.items.flatMap((i) => (i.kind === "step" && i.step === step ? i.n : []));
  // Sin respuestas escritas para ese pasaje, las sugerencias las contesta la IA.
  if (!TALKS[step]) return OPENERS.filter((text) => !talk.items.some((i) => i.kind === "me" && i.text === text)).map((text) => ({ text, go: () => { talk.begin(step); talk.ask(text, stepByKey(step)?.ref); } }));
  return TALKS[step].flatMap((line, n) => (used.includes(n) ? [] : { text: line.q, go: () => talk.askStep(step, n) }));
}

/** Preguntas con respuesta escrita que aún no se han hecho, primero las de sus temas. */
export function useGeneralIdeas(count: number): Idea[] {
  const talk = useTalk();
  const { topics } = useReader();
  const used = talk.items.flatMap((i) => (i.kind === "prepared" ? i.id : []));
  const mine = (q: (typeof QUESTIONS)[number]) => q.topics.some((t) => topics.includes(t));
  return QUESTIONS.filter((q) => !used.includes(q.id)).sort((a, b) => Number(mine(b)) - Number(mine(a))).slice(0, count)
    .map((q) => ({ text: q.text, go: () => talk.askPrepared(q.id) }));
}

/** Preguntas en grande, para empezar. */
export function Starts({ ideas, on }: { ideas: Idea[]; on?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.starts}>
      {ideas.map((q) => (
        <Pressable key={q.text} accessibilityRole="button" onPress={q.go} style={({ pressed }) => [styles.start, { backgroundColor: on ?? theme.panel }, pressed && styles.pressed]}>
          <Txt variant="strong" style={styles.fill}>{q.text}</Txt>
          <Icon name="forward" color={theme.muted} size={15} />
        </Pressable>
      ))}
    </View>
  );
}

/** La conversación y dónde escribir. La usan la pestaña Preguntar y cada paso del camino. */
export function Chat({ head, intro, starts, inStep = false, foot, bottom = 0 }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const typing = useKeyboardState((k) => k.isVisible);
  const talk = useTalk();
  const reader = useReader();
  const me = useMe().data;
  const field = useRef<TextInputInstance>(null);
  const list = useRef<ScrollViewInstance>(null);
  const root = useRef<ViewInstance>(null);
  const [draft, setDraft] = useState("");
  const [room, setRoom] = useState(0);
  /** Lo que hay entre el final de esta pantalla y el borde del teléfono: la barra de pestañas. */
  const [below, setBelow] = useState(0);
  const keyboard = useReanimatedKeyboardAnimation();
  const lift = useAnimatedStyle(() => ({ paddingBottom: Math.max(bottom, Math.abs(keyboard.height.get()) - below) }));

  const { items, status, blocked, quote } = talk;
  const busy = status !== "idle";
  const turns = groupTurns(items);
  const started = items.length > 0;
  const last = items.at(-1);

  // La respuesta llega poco a poco: con lector de pantalla se avisa una vez, cuando ya está entera.
  const was = useRef(status);
  useEffect(() => {
    if (was.current === "writing" && status === "idle") announce("Respuesta lista");
    if (was.current === "thinking" && status === "idle" && last?.kind !== "me") announce("Respuesta lista");
    was.current = status;
  }, [status, last]);

  useEffect(() => { if (quote) field.current?.focus(); }, [quote]);

  // La pregunta sube arriba del todo y la respuesta aparece debajo.
  const asked = items.findLast((i) => i.kind === "me")?.key;
  const places = useRef(new Map<string, number>());
  const pending = useRef<string | undefined>(undefined);
  useEffect(() => { pending.current = status === "loading" ? undefined : asked; }, [asked, status]);
  const settle = (key: string, y: number) => {
    places.current.set(key, y);
    if (pending.current !== key) return;
    pending.current = undefined;
    requestAnimationFrame(() => list.current?.scrollTo({ y: Math.max(0, y - 8), animated: true }));
  };

  const send = () => {
    if (!draft.trim() || busy) return;
    talk.ask(draft);
    setDraft("");
  };
  const ofStep = useStepIdeas(talk.topic);
  const general = useGeneralIdeas(6);
  const ideas = !started || busy || blocked ? [] : [
    ...(last?.kind === "answer" ? follow(reader.answers).map((text) => ({ text, go: () => talk.ask(text) })) : []),
    ...ofStep,
    ...(inStep || last?.kind === "answer" ? [] : general),
  ];

  return (
    <View ref={root} style={[styles.fill, { backgroundColor: theme.page }]} onLayout={() => root.current?.measureInWindow((_x, y, _w, h) => setBelow(Math.max(0, Dimensions.get("screen").height - y - h)))}>
        <Animated.View style={[styles.column, { paddingTop: insets.top }, lift]}>
          {head}
          {status === "loading" ? <Loading /> : talk.failure ? <Failure error={talk.failure.error} retry={() => talk.open(talk.failure!.id)} /> : (
            <ScrollView ref={list} style={styles.fill} contentContainerStyle={styles.thread} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive"
              onLayout={(e) => setRoom(e.nativeEvent.layout.height)}>
              {(!started || inStep) && <View style={styles.intro}>{intro}{!started && <Starts ideas={starts} />}</View>}
              {turns.map((turn, i) => {
                const final = i === turns.length - 1;
                return (
                  <View key={turn.key} onLayout={(e) => settle(turn.key, e.nativeEvent.layout.y)} style={[styles.turn, final && { minHeight: Math.max(0, room - 24) }]}>
                    {turn.items.map((item) => <Message key={item.key} item={item} answers={reader.answers} writing={status === "writing" && item === last} />)}
                    {final && status === "thinking" && <Thinking />}
                    {final && blocked && <Gate />}
                  </View>
                );
              })}
            </ScrollView>
          )}
          {ideas.length > 0 && !quote && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.ideasBox} contentContainerStyle={styles.ideas}>
              {ideas.map((idea) => (
                <Pressable key={idea.text} accessibilityRole="button" onPress={idea.go}
                  style={({ pressed }) => [styles.idea, { borderColor: theme.line }, pressed && styles.pressed]}>
                  <Txt variant="strong" maxFontSizeMultiplier={1.5} style={styles.ideaText}>{idea.text}</Txt>
                </Pressable>
              ))}
            </ScrollView>
          )}
          {quote && (
            <View style={styles.quote}>
              <Medal art={artOf(quote)} size={34} />
              <Txt variant="strong" style={styles.fill}>{formatRef(quote)}</Txt>
              <IconButton icon="close" label={`No preguntar sobre ${formatRef(quote)}`} onPress={() => talk.setQuote(null)} />
            </View>
          )}
          <View style={styles.composer}>
            <TextInput
              ref={field} value={draft} onChangeText={setDraft} multiline rows={Platform.OS === "web" ? 1 : undefined} maxLength={2000}
              placeholder={quote ? "¿Qué quieres saber?" : inStep ? "Escribe tu pregunta" : "Pregunta lo que sea"} placeholderTextColor={theme.muted} accessibilityLabel="Tu pregunta"
              selectionColor={theme.mark} style={[styles.input, { color: theme.ink, backgroundColor: theme.panel }]}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={status === "thinking" || status === "writing" ? "Detener la respuesta" : "Enviar"}
              accessibilityState={{ disabled: !busy && !draft.trim() }} disabled={status === "loading" || (!busy && !draft.trim())} onPress={busy ? talk.stop : send}
              style={({ pressed }) => [styles.send, { backgroundColor: !busy && !draft.trim() ? theme.line : pressed ? theme.redPressed : theme.red }]}>
              <Icon name={busy ? "stop" : "send"} color={!busy && !draft.trim() ? theme.muted : theme.onRed} />
            </Pressable>
          </View>
          {me?.ai && me.profile?.chatConsent && me.messagesLeft > 0 && me.messagesLeft <= 3 && !busy && (
            <Txt variant="small" center style={styles.left}>{me.messagesLeft === 1 ? "Te queda 1 pregunta hoy" : `Te quedan ${me.messagesLeft} preguntas hoy`}</Txt>
          )}
          {foot && !typing && <View style={styles.under}>{foot}</View>}
        </Animated.View>
    </View>
  );
}

/** Agrupa cada pregunta con lo que la responde. */
function groupTurns(items: Item[]) {
  const turns: { key: string; items: Item[] }[] = [];
  for (const item of items) {
    if (item.kind === "me" || !turns.length) turns.push({ key: item.key, items: [item] });
    else turns.at(-1)!.items.push(item);
  }
  return turns;
}

export function Message({ item, answers, writing }: { item: Item; answers: Answers; writing: boolean }) {
  const theme = useTheme();
  if (item.kind === "answer") return <Answer content={item.content} writing={writing} />;
  if (item.kind === "prepared") return <Animated.View entering={FadeInDown.duration(260)}><Prepared id={item.id} answers={answers} /></Animated.View>;
  if (item.kind === "step") {
    return (
      <Animated.View entering={FadeInDown.duration(260)} style={styles.answer}>
        <Txt variant="reading">{TALKS[item.step]?.[item.n]?.a}</Txt>
        <Txt variant="small">Respuesta escrita por Christigo, sin IA.</Txt>
      </Animated.View>
    );
  }
  return (
    <View style={[styles.mine, { backgroundColor: theme.mine }]}>
      {item.quote && (
        <View style={styles.cite}>
          <Medal art={artOf(item.quote)} size={32} />
          <Txt variant="strong" color={theme.onMine} style={styles.citeText}>{formatRef(item.quote)}</Txt>
        </View>
      )}
      <Txt selectable color={theme.onMine} style={styles.mineText}>{item.text}</Txt>
    </View>
  );
}

/** Lo que falta para contestar la última pregunta, en el mismo sitio donde saldría la respuesta. */
function Gate() {
  const theme = useTheme();
  const talk = useTalk();
  const premium = usePremium();
  const { blocked, retry } = talk;
  // Al renovar el plan, la pregunta sigue su camino sin tener que repetirla.
  const resume = blocked?.reason === "premium" && premium;
  const go = useRef(retry);
  useEffect(() => { go.current = retry; });
  useEffect(() => { if (resume) go.current(); }, [resume]);
  if (!blocked) return null;
  if (blocked.reason === "consent") return <View style={styles.gateBox}><ChatConsent onAllowed={() => go.current()} /></View>;
  const card = {
    premium: { title: "Tu plan ha terminado", text: "Las preguntas las contesta la IA, que es de Premium. La tuya te espera aquí.", action: "Ver Premium", go: () => router.push("/premium") },
    off: { title: "La IA no está disponible ahora", text: "Puedes seguir con tu camino, la Biblia y las preguntas de abajo, que ya tienen respuesta escrita.", action: "Volver a intentarlo", go: retry },
    limit: { title: `Has hecho las ${MESSAGES_PER_DAY} preguntas de hoy`, text: `Mañana tendrás otras ${MESSAGES_PER_DAY}. Las que ya tienen respuesta escrita no cuentan.`, action: undefined, go: retry },
    error: { title: "No ha llegado la respuesta", text: blocked.error ? errorText(blocked.error) : "La has detenido antes de que empezara. Cuenta como una de las de hoy.", action: "Volver a preguntar", go: retry },
  }[blocked.reason];
  return (
    <View style={[styles.gate, { backgroundColor: theme.panel }]} accessibilityLiveRegion="polite">
      <Txt variant="heading">{card.title}</Txt>
      <Txt>{card.text}</Txt>
      {card.action && <Button onPress={card.go}>{card.action}</Button>}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { flex: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  thread: { paddingTop: 6, paddingBottom: 12, gap: 24 },
  intro: { paddingHorizontal: GUTTER, gap: 18 },
  starts: { gap: 9 },
  start: { minHeight: 56, borderRadius: 17, paddingHorizontal: 18, paddingVertical: 13, flexDirection: "row", alignItems: "center", gap: 12 },
  pressed: { opacity: 0.75 },
  turn: { gap: 20 },
  mine: { alignSelf: "flex-end", maxWidth: "84%", marginRight: GUTTER, borderRadius: 21, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 11, gap: 8 },
  mineText: { fontSize: 18, lineHeight: 25 },
  cite: { flexDirection: "row", alignItems: "center", gap: 9 },
  citeText: { fontSize: 15, lineHeight: 20, flexShrink: 1 },
  ideasBox: { flexGrow: 0 },
  ideas: { gap: 8, paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 2 },
  idea: { minHeight: 44, borderWidth: 2, borderRadius: 22, paddingHorizontal: 16, justifyContent: "center" },
  ideaText: { fontSize: 16, lineHeight: 21 },
  quote: { flexDirection: "row", alignItems: "center", gap: 10, paddingLeft: GUTTER, paddingRight: 10, paddingTop: 6 },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8, paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 9 },
  input: { flex: 1, minHeight: 50, maxHeight: 150, borderRadius: 25, paddingHorizontal: 19, paddingTop: 13, paddingBottom: 13, fontFamily: fonts.text, fontSize: 18, textAlignVertical: "center" },
  send: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  left: { paddingBottom: 8 },
  under: { paddingHorizontal: GUTTER, paddingBottom: 10 },
  answer: { gap: 12, paddingHorizontal: GUTTER },
  gateBox: { paddingHorizontal: GUTTER },
  gate: { marginHorizontal: GUTTER, borderRadius: 22, padding: 18, gap: 12 },
});
