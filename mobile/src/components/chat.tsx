import { router } from "expo-router";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Dimensions, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance, type TextInputInstance, type ViewInstance } from "react-native";
import { useKeyboardState, useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, { FadeInDown, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./button";
import { ChatConsent } from "./chat-consent";
import { HelpCard } from "./help";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Medal } from "./picture";
import { Reply } from "./reply";
import { Failure, Loading } from "./state";
import { Txt } from "./text";
import { Thinking } from "./thinking";
import { Answer, Paragraphs, Prepared, WRITTEN } from "./thread";
import { inDanger } from "@/data/danger";
import { MESSAGES_PER_DAY } from "@/data/plans";
import { QUESTIONS } from "@/data/questions";
import type { Answers } from "@/data/quiz";
import { TALKS } from "@/data/talks";
import { announce, useBigText } from "@/lib/access";
import { artOf } from "@/lib/art";
import { formatRef } from "@/lib/bible";
import { stepByKey } from "@/lib/steps";
import { useMe, usePremium } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { useTextSize } from "@/lib/reading-prefs";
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
const OPENERS = ["¿Cómo se nota esto en un día normal?", "¿Qué pasa antes y después?", "¿Qué quiere decir?"];

export type Idea = { text: string; go: () => void };
type Props = {
  head: ReactNode;
  /** Lo que se ve antes de la primera pregunta. */
  intro: ReactNode;
  /** Las preguntas con que empezar, bajo la introducción, y sobre qué son. */
  starts: Idea[]; startsTitle?: string;
  /** En la sesión del día, la introducción sigue arriba al hablar y solo se sugiere sobre su lectura. */
  inStep?: boolean;
  /** Bajo las preguntas de empezar, mientras no se ha preguntado nada. Con esto, el campo de escribir sube arriba. */
  below?: ReactNode;
  /** Bajo el campo de texto. Desaparece al escribir. */
  foot?: ReactNode;
  /** Margen de abajo cuando no hay teclado. */
  bottom?: number;
};

/** Preguntas sobre una lectura que aún no se han hecho, "most" como mucho. Las escritas van delante. */
export function useStepIdeas(step: string | null | undefined, most = 3): Idea[] {
  const talk = useTalk();
  if (!step) return [];
  const used = talk.items.flatMap((i) => (i.kind === "step" && i.step === step ? i.n : []));
  const written = (TALKS[step] ?? []).flatMap((line, n) => (used.includes(n) ? [] : { text: line.q, go: () => talk.askStep(step, n) }));
  // Estas las contesta la IA.
  const open = OPENERS.filter((text) => !talk.items.some((i) => i.kind === "me" && i.text === text)).map((text) => ({ text, go: () => { talk.begin(step); talk.ask(text, stepByKey(step)?.ref); } }));
  return [...written, ...open].slice(0, most);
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

/** La conversación y dónde escribir. La usan la pestaña Preguntar y la sesión del día. */
export function Chat({ head, intro, starts, startsTitle, inStep = false, below: after, foot, bottom = 0 }: Props) {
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
  const last = items.findLast((i) => i.kind !== "noted");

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
  const ofStep = useStepIdeas(talk.topic, inStep ? 2 : 3);
  const fontSize = 19 * useTextSize();
  const big = useBigText();
  /** Antes de preguntar nada, el campo es lo primero de la pantalla. */
  const upper = Boolean(after) && !started;
  const general = useGeneralIdeas(6);
  const ideas = !started || busy || blocked ? [] : [
    ...(last?.kind === "answer" ? follow(reader.answers).map((text) => ({ text, go: () => talk.ask(text) })) : []),
    ...ofStep,
    ...(inStep || last?.kind === "answer" ? [] : general),
  ];

  const composer = (
    <>
      {quote && (
        <View style={styles.quote}>
          <Medal art={artOf(quote)} size={34} />
          <Txt variant="strong" style={styles.fill}>{formatRef(quote)}</Txt>
          <IconButton icon="close" word="Quitar" label={`Quitar ${formatRef(quote)} de la pregunta`} onPress={() => talk.setQuote(null)} />
        </View>
      )}
      <View style={[styles.composer, big && styles.stack]}>
        <TextInput
          ref={field} value={draft} onChangeText={setDraft} multiline={!big} rows={Platform.OS === "web" ? 1 : undefined} maxLength={2000}
          placeholder={quote ? "¿Qué quieres saber?" : inStep ? "Escribe tu pregunta" : "Pregunta lo que sea"} placeholderTextColor={theme.muted} accessibilityLabel="Tu pregunta"
          selectionColor={theme.mark} style={[styles.input, { color: theme.ink, backgroundColor: theme.panel, fontSize }]}
        />
        {/* Con letra muy grande va en su propia línea: hasta que hay algo que enviar, ese sitio es para leer. */}
        {(!big || busy || draft.trim() !== "") && <Pressable accessibilityRole="button" accessibilityLabel={busy ? "Parar la respuesta" : "Enviar"}
          accessibilityState={{ disabled: !busy && !draft.trim() }} disabled={status === "loading" || (!busy && !draft.trim())} onPress={busy ? talk.stop : send}
          style={({ pressed }) => [styles.send, { backgroundColor: !busy && !draft.trim() ? theme.line : pressed ? theme.redPressed : theme.red }]}>
          <Txt variant="strong" color={!busy && !draft.trim() ? theme.muted : theme.onRed}>{busy ? "Parar" : "Enviar"}</Txt>
        </Pressable>}
      </View>
    </>
  );

  return (
    <View ref={root} style={[styles.fill, { backgroundColor: theme.page }]} onLayout={() => root.current?.measureInWindow((_x, y, _w, h) => setBelow(Math.max(0, Dimensions.get("screen").height - y - h)))}>
        <Animated.View style={[styles.column, { paddingTop: insets.top }, lift]}>
          {head}
          {status === "loading" ? <Loading /> : talk.failure ? <Failure error={talk.failure.error} retry={() => talk.open(talk.failure!.id)} /> : (
            <ScrollView ref={list} style={styles.fill} contentContainerStyle={styles.thread} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive"
              onLayout={(e) => setRoom(e.nativeEvent.layout.height)}>
              {(!started || inStep) && <View style={styles.intro}>{intro}{upper && composer}{!started && startsTitle && <Txt variant="strong">{startsTitle}</Txt>}{!started && <Starts ideas={starts} />}{!started && after}</View>}
              {turns.map((turn, i) => {
                const final = i === turns.length - 1;
                // Los teléfonos salen al momento y sin red, conteste o no la IA. Y entonces no se vende nada.
                const danger = turn.items[0].kind === "me" && inDanger(turn.items[0].text);
                return (
                  <View key={turn.key} onLayout={(e) => settle(turn.key, e.nativeEvent.layout.y)} style={[styles.turn, final && { minHeight: Math.max(0, room - 24) }]}>
                    {turn.items.map((item) => (
                      <Fragment key={item.key}>
                        <Message item={item} answers={reader.answers} writing={status === "writing" && item === last} />
                        {danger && item.kind === "me" && <HelpCard />}
                      </Fragment>
                    ))}
                    {final && status === "thinking" && <Reply by="Preparando la respuesta"><Thinking /></Reply>}
                    {final && blocked && !(danger && blocked.reason === "premium") && <Gate />}
                    {final && !danger && ideas.length > 0 && <View style={[styles.more, { borderColor: theme.line }]}><Txt variant="heading">Puedes seguir por aquí</Txt><Starts ideas={ideas.slice(0, 3)} /></View>}
                  </View>
                );
              })}
            </ScrollView>
          )}
          {!upper && <View style={styles.lower}>{composer}</View>}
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
    const text = TALKS[item.step]?.[item.n]?.a ?? "";
    return <Animated.View entering={FadeInDown.duration(260)}><Reply by={WRITTEN} speech={text}><Paragraphs text={text} /></Reply></Animated.View>;
  }
  if (item.kind === "noted") {
    return (
      <Animated.View entering={FadeInDown.duration(260)} style={[styles.noted, { borderColor: theme.line }]} accessibilityLiveRegion="polite">
        <Txt variant="strong">Lo recordaré otros días</Txt>
        <Txt>{item.text}</Txt>
        <Button kind="text" small icon="compose" style={styles.see} onPress={() => router.push("/recuerdos")}>Ver o cambiar</Button>
      </Animated.View>
    );
  }
  return (
    <View style={styles.asked}>
      <Txt variant="small">Tu pregunta</Txt>
      <View style={[styles.mine, { backgroundColor: theme.mine }]}>
        {item.quote && (
          <View style={styles.cite}>
            <Medal art={artOf(item.quote)} size={32} />
            <Txt variant="strong" color={theme.onMine} style={styles.citeText}>{formatRef(item.quote)}</Txt>
          </View>
        )}
        <Txt selectable color={theme.onMine} style={styles.mineText}>{item.text}</Txt>
      </View>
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
    off: { title: "La IA no está disponible ahora", text: "Puedes seguir con tu viaje y con la Biblia. Prueba otra vez dentro de unos minutos: tu pregunta se queda aquí.", action: "Volver a intentarlo", go: retry },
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
  thread: { paddingTop: 6, paddingBottom: 16, gap: 36 },
  intro: { paddingHorizontal: GUTTER, gap: 18 },
  starts: { gap: 12 },
  start: { minHeight: 56, borderRadius: 17, paddingHorizontal: 18, paddingVertical: 13, flexDirection: "row", alignItems: "center", gap: 12 },
  pressed: { opacity: 0.75 },
  turn: { gap: 26 },
  asked: { alignSelf: "flex-end", alignItems: "flex-end", maxWidth: "84%", marginRight: GUTTER, gap: 5 },
  mine: { borderRadius: 21, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 11, gap: 8 },
  mineText: { fontSize: 19, lineHeight: 27 },
  cite: { flexDirection: "row", alignItems: "center", gap: 9 },
  citeText: { fontSize: 17, lineHeight: 23, flexShrink: 1 },
  lower: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 9, gap: 6 },
  quote: { flexDirection: "row", alignItems: "center", gap: 10 },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  input: { flex: 1, minHeight: 56, maxHeight: 150, borderRadius: 28, paddingHorizontal: 19, paddingTop: 15, paddingBottom: 15, fontFamily: fonts.text, textAlignVertical: "center" },
  stack: { flexDirection: "column", alignItems: "stretch" },
  send: { minHeight: 56, borderRadius: 28, paddingHorizontal: 20, alignItems: "center", justifyContent: "center" },
  more: { marginHorizontal: GUTTER, borderTopWidth: 1.5, paddingTop: 20, gap: 12 },
  left: { paddingBottom: 8 },
  under: { paddingHorizontal: GUTTER, paddingBottom: 10 },
  noted: { marginHorizontal: GUTTER, borderWidth: 1.5, borderRadius: 17, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, gap: 4 },
  see: { alignSelf: "flex-start", paddingHorizontal: 0 },
  gateBox: { paddingHorizontal: GUTTER },
  gate: { marginHorizontal: GUTTER, borderRadius: 22, padding: 18, gap: 12 },
});
