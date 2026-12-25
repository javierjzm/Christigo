import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type TextInstance } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { effects, type Answers } from "@/data/quiz";
import { topicById, TOPICS } from "@/data/topics";
import { focusOn, useScreenReader } from "@/lib/access";
import { TOPIC_ART, type ArtId } from "@/lib/art";
import { formatRef } from "@/lib/bible";
import { stepDetail } from "@/lib/steps";
import { buildJourney, inOrder, placeOf } from "@/lib/route";
import { excerpt } from "@/lib/story";
import { preview } from "@/lib/quiz-preview";
import { chosenIn, NOTHING, PARTS, STEPS, timeLabel, withChoice, type Given, type Step } from "@/lib/quiz-steps";
import { useFinishQuiz } from "@/lib/reader";
import { useSession } from "@/lib/session";
import { MAX_WIDTH, OVER, useTheme } from "@/theme";
import { Button } from "./button";
import { Icon } from "./icon";
import { Label } from "./label";
import { Medal, Picture } from "./picture";
import { QuizQuestion } from "./quiz-question";
import { SizePicker } from "./size-picker";
import { ErrorNote } from "./state";
import { Txt } from "./text";
import { Thread } from "./thread";

type Page = Step | "intro" | "verse" | "size" | "result" | "route" | "save";
const questionsFrom = STEPS.filter((s) => s.part < 2);
const FULL: Page[] = ["intro", ...questionsFrom, "verse", ...STEPS.filter((s) => s.part === 2), "size", "result", "route", "save"];
const AGAIN: Page[] = [...STEPS, "result", "save"];
const isStep = (page: Page): page is Step => typeof page === "object";

type Props = {
  onDone: () => void;
  onBack: () => void;
  /** Con respuestas previas no se repiten la entrada ni el viaje. */
  start?: Given;
};

/**
 * Cuestionario del principio, de unos tres minutos. A mitad enseña un pasaje elegido con lo
 * contestado y al final, una respuesta de muestra. Todo se puede saltar y nada se guarda sin permiso.
 */
export function Quiz({ onDone, onBack, start }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const theme = useTheme();
  const { signedIn } = useSession();
  const screenReader = useScreenReader();
  const finish = useFinishQuiz();
  const pages = start ? AGAIN : FULL;
  const [at, setAt] = useState(0);
  const [given, setGiven] = useState<Given>(start ?? NOTHING);
  const [busy, setBusy] = useState<"keep" | "today" | null>(null);
  const [error, setError] = useState<unknown>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const title = useRef<TextInstance>(null);
  const page = pages[at];
  const answered = STEPS.filter((s) => chosenIn(given, s.key).length > 0).length;

  useEffect(() => { if (at > 0) focusOn(title); }, [at]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const save = async (values: Given, keep: boolean) => {
    setBusy(keep ? "keep" : "today");
    setError(null);
    try {
      await finish(values.answers, values.topics, keep);
      onDone();
    } catch (e) {
      setError(e);
      setBusy(null);
    }
  };
  /** Sin ninguna respuesta no hay ejemplo que enseñar ni nada que guardar. */
  const go = (empty = answered === 0) => {
    clearTimeout(timer.current);
    let next = at + 1;
    while (empty && (pages[next] === "result" || pages[next] === "verse")) next++;
    setAt(next);
  };
  const back = () => {
    clearTimeout(timer.current);
    if (at === 0) return onBack();
    let previous = at - 1;
    while (answered === 0 && (pages[previous] === "result" || pages[previous] === "verse")) previous--;
    setAt(previous);
  };
  const goBack = useRef(back);
  useEffect(() => { goBack.current = back; });
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const watch = BackHandler.addEventListener("hardwareBackPress", () => { goBack.current(); return true; });
    return () => watch.remove();
  }, []);

  const change = (step: Step, ids: string[]) => {
    setGiven(withChoice(given, step, ids));
    if (Platform.OS !== "web") void Haptics.selectionAsync().catch(() => {});
    // Con una sola respuesta se pasa solo, tras un instante para verla. Con lector de pantalla, no:
    // cambiar de pantalla al elegir desorienta.
    clearTimeout(timer.current);
    if (!step.max && !screenReader) timer.current = setTimeout(() => go(false), 260);
  };

  const topic = topicById(given.topics[0] ?? "") ?? TOPICS[0];
  const art: ArtId = isStep(page) ? page.art : { intro: "babel", verse: TOPIC_ART[topic.id], size: "trigal", result: "caminante", route: "estrellas", save: "hijo" }[page] as ArtId;
  // Con ocho temas o tres respuestas de muestra el panel ocupa casi todo: el cuadro se encuadra en lo que queda.
  const tall = !isStep(page) ? page === "size" : page.key === "topics" || Boolean(page.message);
  const top = insets.top + 58;

  let body: ReactNode;
  let foot: ReactNode;
  if (isStep(page)) {
    const chosen = chosenIn(given, page.key);
    body = <QuizQuestion step={page} chosen={chosen} onChange={(ids) => change(page, ids)} titleRef={title} />;
    foot = chosen.length ? <Button onPress={() => go()}>Seguir</Button> : <Button kind="text" style={styles.skip} onPress={() => go()}>Saltar</Button>;
  } else if (page === "intro") {
    body = (
      <>
        <Txt ref={title} variant="display">Tres minutos para aprender a hablarte</Txt>
        <Txt variant="reading">{`Son ${STEPS.length} preguntas cortas. Cada una cambia algo: cómo te respondo, qué te propongo leer o a qué hora te propongo el aviso. Los avisos se encienden después, en «Tú».`}</Txt>
        <Txt variant="reading">Puedes saltarte cualquiera. Al final decides si se guardan.</Txt>
        <Txt color={theme.muted}>Leer es gratis. Escuchar en voz alta, las explicaciones y preguntar a la inteligencia artificial (IA) son de pago: al acabar ves el precio y decides.</Txt>
      </>
    );
    foot = (
      <>
        <Button onPress={() => go(false)}>Primera pregunta</Button>
        <Button kind="text" busy={busy !== null} onPress={() => void save(NOTHING, false)}>Entrar sin contestar</Button>
      </>
    );
  } else if (page === "verse") {
    const passage = topic.passages[0];
    body = (
      <>
        <Txt ref={title} variant="title">{given.topics.length ? `Para ${topic.name.toLowerCase()}, empezaría por aquí` : "Yo empezaría por aquí"}</Txt>
        <Txt variant="strong" color={theme.mark}>{formatRef(passage.ref)}</Txt>
        <Txt variant="reading">{passage.note}</Txt>
        <Txt color={theme.muted}>Ya sé qué enseñarte. Ahora, cómo contártelo.</Txt>
      </>
    );
    foot = <Button onPress={() => go()}>Seguir</Button>;
  } else if (page === "result") {
    const sample = preview(given.answers);
    const changes = effects(given.answers);
    body = (
      <>
        <Txt ref={title} variant="display">Así te voy a responder</Txt>
        <Txt color={theme.muted}>Un ejemplo ya preparado, con lo que has elegido. Las respuestas las da la IA y son de Premium.</Txt>
        <View style={[styles.mine, { backgroundColor: theme.mine }]} accessible accessibilityLabel={`Ejemplo de pregunta: ${sample.question}`}><Txt color={theme.onMine}>{sample.question}</Txt></View>
        <Txt variant="reading">{sample.text}</Txt>
        <Thread links={[{ ref: sample.ref, note: sample.note }]} still />
        {sample.dispute && <Txt>{sample.dispute}</Txt>}
        {sample.closing && <Txt variant="reading">{sample.closing}</Txt>}
        {changes.length > 0 && (
          <View style={[styles.changes, { backgroundColor: theme.panel }]}>
            <Txt variant="heading">Con lo que me has contado</Txt>
            {changes.map((c) => <View key={c} style={styles.change}><Icon name="check" color={theme.mark} size={18} style={styles.check} /><Txt style={styles.grow}>{c}</Txt></View>)}
          </View>
        )}
      </>
    );
    foot = <Button onPress={() => go()}>Seguir</Button>;
  } else if (page === "size") {
    body = (
      <>
        <Txt ref={title} variant="display">¿Lees bien esta letra?</Txt>
        <Txt>Elige la que te resulte más cómoda. Se puede cambiar cuando quieras en «Tú».</Txt>
        <SizePicker />
      </>
    );
    foot = <Button onPress={() => go()}>Seguir</Button>;
  } else if (page === "route") {
    const parts = buildJourney(given.answers, given.topics);
    const [first] = parts[0].stages;
    const after = (interest?: Answers["interest"]) => placeOf(parts, inOrder(parts, [], interest)[1].steps[0].key)!.part;
    const then = after(given.answers.interest);
    // Solo es de Premium si lo contestado cambia el orden de la Biblia, que es el que sigue cualquiera.
    const moved = then !== after();
    body = (
      <>
        <Txt ref={title} variant="display">Tu viaje por la Biblia</Txt>
        <Txt>{`${parts.flatMap((p) => p.stages).flatMap((s) => s.steps).length} días, con una lectura corta cada uno. Empiezas por estas tres.`}</Txt>
        {first.steps.map((step, i) => (
          <View key={step.key} style={styles.stage} accessible accessibilityLabel={`Día ${i + 1}. ${step.title}. ${stepDetail(step)}`}>
            <Medal art={step.art} size={56} />
            <View style={styles.grow}>
              <Txt variant="strong">{`${i + 1}. ${step.title}`}</Txt>
              <Txt color={theme.muted}>{stepDetail(step)}</Txt>
            </View>
          </View>
        ))}
        <Txt>{moved ? `Después, con Premium, seguirías por «${then.name}», según lo que has contestado.` : `Después sigues por «${then.name}». Puedes cambiar de etapa cuando quieras.`}</Txt>
        <ErrorNote error={error} />
      </>
    );
    foot = <Button busy={busy !== null} onPress={() => { if (answered === 0) void save(NOTHING, false); else go(); }}>Seguir</Button>;
  } else {
    body = (
      <>
        <Txt ref={title} variant="display">¿Guardo tus respuestas?</Txt>
        <Txt>Dicen cosas de tus creencias y de cómo estás. Solo sirven para adaptar lo que te cuento, y puedes verlas, cambiarlas o borrarlas cuando quieras en «Tú».</Txt>
        <Txt color={theme.muted}>{signedIn ? "Se guardan en tu cuenta." : "Se guardan en este teléfono y, si creas una cuenta, también en ella."} Si las usas solo hoy, se borran cuando abras la app otro día. Las que tuvieras guardadas de antes se borran ahora.</Txt>
        <ErrorNote error={error} />
      </>
    );
    foot = (
      <>
        <Button busy={busy === "keep"} disabled={busy !== null} onPress={() => void save(given, true)}>Guardarlas</Button>
        <Button kind="soft" busy={busy === "today"} disabled={busy !== null} onPress={() => void save(given, false)}>Usarlas solo hoy</Button>
      </>
    );
  }

  return (
    <View style={styles.fill}>
      <StatusBar style="light" />
      <Animated.View key={art} entering={FadeIn.duration(350)} exiting={FadeOut.duration(350)} pointerEvents="none"
        style={[styles.art, { height: width > height ? height : page === "result" || page === "route" ? height * 0.45 : tall ? Math.max(200, height * 0.32) : page === "verse" ? height * 0.66 : height * 0.75 }]}><Picture art={art} /></Animated.View>
      {page === "verse" && (
        <View style={[styles.verse, { paddingTop: top + 10 }]}><Label text={excerpt(topic.passages[0].ref)} size={21} maxScale={1.3} /></View>
      )}
      <Pressable accessibilityRole="button" onPress={back} style={[styles.back, { top: insets.top + 6 }]}><Icon name="back" color={OVER.ink} size={22} /><Txt variant="strong" color={OVER.ink} maxFontSizeMultiplier={1.4}>Atrás</Txt></Pressable>
      <View style={[styles.panel, { backgroundColor: theme.page, maxHeight: height - top }]}>
        {isStep(page) && <Progress step={page} />}
        <Animated.View key={at} entering={FadeIn.duration(220)} style={styles.shrink}>
          <ScrollView alwaysBounceVertical={false} style={styles.shrink} contentContainerStyle={[styles.content, !isStep(page) && styles.contentAlone]}>{body}</ScrollView>
        </Animated.View>
        <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>{foot}</View>
      </View>
    </View>
  );
}

/** Tres tramos, como los de una historia, y cuánto queda de verdad. */
function Progress({ step }: { step: Step }) {
  const theme = useTheme();
  const index = STEPS.indexOf(step);
  return (
    <View style={styles.progress} accessible accessibilityRole="progressbar" accessibilityLabel={`${PARTS[step.part]}. Pregunta ${index + 1} de ${STEPS.length}. ${timeLabel(index)}`}>
      <View style={styles.parts}>
        {PARTS.map((name, part) => {
          const inside = STEPS.filter((s) => s.part === part);
          const done = part < step.part ? 1 : part > step.part ? 0 : (inside.indexOf(step) + 1) / inside.length;
          return <View key={name} style={[styles.part, { backgroundColor: theme.line }]}><View style={[styles.done, { width: `${done * 100}%`, backgroundColor: theme.ring }]} /></View>;
        })}
      </View>
      <View style={styles.where}>
        <Txt variant="small" color={theme.ink} style={styles.grow}>{PARTS[step.part]}</Txt>
        <Txt variant="small">{timeLabel(index)}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: OVER.black, justifyContent: "flex-end" },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  art: { position: "absolute", top: 0, left: 0, right: 0 },
  verse: { position: "absolute", top: 0, left: 0, right: 0, paddingHorizontal: 18, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  back: { position: "absolute", left: 10, minHeight: 48, borderRadius: 24, paddingLeft: 10, paddingRight: 16, flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(0,0,0,0.7)", zIndex: 2 },
  panel: { borderTopLeftRadius: 26, borderTopRightRadius: 26, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", overflow: "hidden" },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10, gap: 14 },
  contentAlone: { paddingTop: 24 },
  foot: { paddingHorizontal: 20, paddingTop: 8, gap: 8 },
  // Igual de alto que el botón al que sustituye, para que nada salte al elegir.
  skip: { minHeight: 56 },
  progress: { paddingHorizontal: 20, paddingTop: 18, gap: 8 },
  parts: { flexDirection: "row", gap: 5 },
  part: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden" },
  done: { height: 5, borderRadius: 3 },
  where: { flexDirection: "row", gap: 12 },
  mine: { alignSelf: "flex-end", maxWidth: "88%", borderRadius: 21, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 10 },
  changes: { borderRadius: 22, padding: 18, gap: 10, marginTop: 4 },
  change: { flexDirection: "row", gap: 11 },
  check: { marginTop: 3 },
  stage: { flexDirection: "row", alignItems: "center", gap: 14 },
});
