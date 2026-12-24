import * as Speech from "expo-speech";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AppState, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View, type TextInstance } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import Animated, { cancelAnimation, Easing, FadeIn, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Label } from "@/components/label";
import { Medal } from "@/components/picture";
import { Scene } from "@/components/scene";
import { Segments } from "@/components/segments";
import { Txt } from "@/components/text";
import { say, Toast } from "@/components/toast";
import { announce, focusOn, useScreenReader } from "@/lib/access";
import { ART } from "@/lib/art";
import { formatRef } from "@/lib/bible";
import { saveLastChapter } from "@/lib/last-chapter";
import { markPart } from "@/lib/local";
import { useMe } from "@/lib/queries";
import { useReadingPrefs } from "@/lib/reading-prefs";
import { placeOf } from "@/lib/route";
import { sharePassage } from "@/lib/share";
import { buildStory, labelCapacity, labelSize, readingTime, type Story, type StoryParams } from "@/lib/story";
import { useTalk } from "@/lib/talk";
import { useDaily } from "@/lib/use-daily";
import { setRead, useFinishReading, useFinishStep, useRoute } from "@/lib/use-route";
import { useSaved } from "@/lib/use-saved";
import { fonts, MAX_WIDTH, OVER } from "@/theme";

const MAX_SCALE = 1.6;
const close = () => { if (router.canGoBack()) router.back(); else router.replace("/"); };

export default function StoryScreen() {
  const params = useLocalSearchParams<StoryParams>();
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const column = Math.min(width, MAX_WIDTH);
  const max = labelCapacity(column - 52, height - insets.top - insets.bottom - 230, Math.min(fontScale, MAX_SCALE));
  const story = buildStory(params, max);
  const which = JSON.stringify(params);
  // Al girar el teléfono las páginas cambian de tamaño: se sigue en el mismo versículo.
  const [place, setPlace] = useState({ which, ref: "" });
  if (!story) {
    return (
      <View style={[styles.fill, styles.missing]}>
        <Txt variant="heading" center color={OVER.ink}>Este pasaje no está en la Biblia de Christigo.</Txt>
        <Button kind="white" onPress={close}>Volver</Button>
      </View>
    );
  }
  const same = place.which === which ? story.slides.findIndex((s) => s.ref === place.ref) : -1;
  return <Player key={`${which}${max}`} story={story} params={params} from={same < 0 ? story.start : same} onPlace={(ref) => setPlace({ which, ref })} />;
}

function Player({ story, params, from: first, onPlace }: { story: Story; params: StoryParams; from: number; onPlace: (ref: string) => void }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const focused = useIsFocused();
  const talk = useTalk();
  const me = useMe().data;
  const finishStep = useFinishStep();
  const finishReading = useFinishReading();
  const route = useRoute();
  const daily = useDaily();
  const key = story.done.kind === "step" ? story.done.key : null;
  const prefs = useReadingPrefs();
  // Un lector de pantalla necesita su propio ritmo.
  const auto = !useScreenReader() && prefs.auto;
  const [index, setIndex] = useState(first);
  // Con movimiento reducido nada avanza solo hasta que se pide.
  const [paused, setPaused] = useState(still);
  const [held, setHeld] = useState(false);
  const [typing, setTyping] = useState(false);
  const [away, setAway] = useState(false);
  const [ended, setEnded] = useState(false);
  const [voice, setVoice] = useState(false);
  const [question, setQuestion] = useState("");
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  /** Tiempo ya leído de esta página, para seguir donde se pausó. */
  const spent = useRef(0);
  const slide = story.slides[index];
  const art = slide.shot[0];
  const saved = useSaved(slide.ref);
  const playing = focused && !paused && !held && !typing && !away && !ended;

  useEffect(() => {
    const watch = AppState.addEventListener("change", (state) => setAway(state !== "active"));
    return () => { watch.remove(); void Speech.stop(); };
  }, []);
  useEffect(() => { if (story.chapter && params.libro) void saveLastChapter(story.chapter); }, [story.chapter, params.libro]);

  const finish = () => {
    const isDaily = key === daily.step.key;
    if (isDaily) daily.finish();
    const inRoute = key !== null && placeOf(route.stages, key) !== null;
    if (key && inRoute && me?.premium && !route.done(key)) {
      // Un paso del camino no acaba al leerlo: ahora se habla.
      setRead(key);
      finishReading();
      talk.begin(key);
      return router.replace({ pathname: "/paso", params: { clave: key } });
    }
    setEnded(true);
    // El versículo del día no cuenta como paso, salvo que también lo sea.
    if (key) finishStep(key, inRoute || !isDaily);
    else if (story.done.kind === "part") { markPart(story.done.key); finishReading(); }
  };
  const move = (step: 1 | -1) => {
    spent.current = 0;
    progress.set(0);
    if (step === 1 && index === story.slides.length - 1) return finish();
    const to = Math.max(0, index + step);
    setIndex(to);
    onPlace(story.slides[to].ref);
    announce(`Versículo ${story.slides[to].number}. ${story.slides[to].text}`);
  };
  const endTitle = useRef<TextInstance>(null);
  useEffect(() => { if (ended) focusOn(endTitle); }, [ended]);
  const next = useEffectEvent(() => move(1));

  useEffect(() => {
    // Sin avance automático, la barra marca la página entera y se pasa tocando.
    if (!auto && !voice) { progress.set(1); return; }
    if (!playing) return;
    const text = slide.text;
    // Hablando no se sabe cuánto falta: la barra se queda casi al final hasta que la voz termina.
    const total = voice ? (text.length * 72 + 600) / prefs.rate : readingTime(text);
    if (voice) spent.current = 0;
    const from = spent.current / total;
    const began = Date.now();
    progress.set(from);
    progress.set(withTiming(voice ? 0.96 : 1, { duration: total - spent.current, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current = true;
    if (voice) {
      Speech.speak(text, {
        language: "es-ES", rate: prefs.rate,
        onDone: () => { if (current) next(); },
        onError: () => { if (current) { setVoice(false); say("Este teléfono no puede leerlo en voz alta."); } },
      });
    } else timer = setTimeout(next, total - spent.current);
    return () => {
      current = false;
      clearTimeout(timer);
      cancelAnimation(progress);
      if (voice) void Speech.stop();
      else spent.current = Math.min(total, spent.current + Date.now() - began);
    };
  }, [playing, auto, index, voice, prefs.rate, slide.text, progress]);

  const pan = usePanGesture({
    activeOffsetY: 14,
    failOffsetX: [-24, 24],
    enabled: !typing,
    onUpdate: (e) => { "worklet"; drag.set(Math.max(0, e.translationY)); },
    onDeactivate: (e) => {
      "worklet";
      if (e.translationY > 110 || e.velocityY > 900) scheduleOnRN(close);
      else drag.set(withSpring(0, { damping: 30, stiffness: 300 }));
    },
  });
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: drag.get() }, { scale: 1 - Math.min(0.12, drag.get() / 2400) }], borderRadius: Math.min(26, drag.get() / 4) }));

  const ask = () => {
    const text = question.trim();
    if (!text) return;
    talk.ask(text, slide.ref);
    router.dismissTo("/hablar");
  };
  const toggleVoice = () => {
    setVoice(!voice);
    if (!voice) { setPaused(false); if (Platform.OS === "ios") say("Si no se oye, quita el modo silencio"); }
  };
  const again = () => { spent.current = 0; progress.set(0); setIndex(0); setEnded(false); };
  // Preguntar es de Premium. Sin él, la lectura no se corta con nada que no se pueda usar.
  const premium = me?.premium ?? false;
  const canAsk = premium && me!.ai;

  return (
    <View style={styles.fill}>
      <StatusBar style="light" />
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, sheet]} onAccessibilityEscape={close}>
          <Scene shot={slide.shot} progress={progress} still={still} />
          <View style={styles.zones} importantForAccessibility={ended ? "no-hide-descendants" : "auto"}>
            <Pressable accessibilityRole="button" accessibilityLabel="Versículo anterior" onPress={() => move(-1)} onLongPress={() => setHeld(true)} delayLongPress={220} onPressOut={() => setHeld(false)} style={styles.before} />
            <Pressable accessibilityRole="button" accessibilityLabel="Versículo siguiente" onPress={() => move(1)} onLongPress={() => setHeld(true)} delayLongPress={220} onPressOut={() => setHeld(false)} style={styles.after} />
          </View>
          <View pointerEvents="box-none" importantForAccessibility={ended ? "no-hide-descendants" : "auto"} style={[styles.column, { paddingTop: insets.top + 8 }]}>
            <Segments count={story.slides.length} index={index} progress={progress} />
            <View style={styles.head}>
              <Medal art={art} size={38} />
              <View style={styles.grow}>
                <Txt variant="strong" color={OVER.ink} numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.name}>{formatRef(slide.ref)}</Txt>
                <Txt variant="small" color={OVER.ink} maxFontSizeMultiplier={1.3}>{ART[art].credit}</Txt>
              </View>
              <IconButton icon={voice ? "mute" : "voice"} label={voice ? "Quitar la voz" : "Leer en voz alta"} color={OVER.ink} onPress={toggleVoice} />
              {(auto || voice) && <IconButton icon={paused ? "play" : "pause"} label={paused ? "Continuar" : "Pausar"} color={OVER.ink} onPress={() => setPaused(!paused)} />}
              <IconButton icon="close" label="Cerrar" color={OVER.ink} onPress={close} />
            </View>
            <View pointerEvents="none" style={styles.grow} />
            <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }} style={{ paddingBottom: insets.bottom + 12 }} pointerEvents="box-none">
              <View pointerEvents="none" style={styles.label}>
                <Label text={slide.text} number={slide.part === 0 ? slide.number : undefined} size={labelSize(slide.text.length)} maxScale={MAX_SCALE} />
              </View>
              <View style={styles.foot}>
                {canAsk ? (
                  <TextInput
                    value={question} onChangeText={setQuestion} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} onSubmitEditing={ask}
                    placeholder="Pregunta" placeholderTextColor={OVER.ink} accessibilityLabel={`Pregunta sobre ${formatRef(slide.ref)}`}
                    returnKeyType="send" maxLength={2000} selectionColor={OVER.ink} maxFontSizeMultiplier={1.4} style={styles.input}
                  />
                ) : <View style={styles.grow} />}
                {typing
                  ? <IconButton icon="send" label="Enviar" color={OVER.ink} disabled={!question.trim()} onPress={ask} />
                  : (
                    <>
                      {story.chapter && (
                        <IconButton icon="text" label="Leer el capítulo como texto" color={OVER.ink}
                          onPress={() => router.replace({ pathname: "/libro/[book]/[chapter]", params: { book: story.chapter!.book, chapter: String(story.chapter!.chapter), v: String(slide.number) } })} />
                      )}
                      <IconButton icon={saved.saved ? "saved" : "save"} label={saved.saved ? "Quitar de guardados" : "Guardar versículo"} color={OVER.ink} onPress={saved.toggle} />
                      <IconButton icon="share" label="Compartir versículo" color={OVER.ink} onPress={() => { setPaused(true); void sharePassage(slide.ref); }} />
                    </>
                  )}
              </View>
            </KeyboardStickyView>
          </View>
          {ended && (
            <Animated.View entering={FadeIn.duration(200)} accessibilityViewIsModal style={[styles.end, { minHeight: height }]}>
              <View style={styles.endColumn}>
                <Txt ref={endTitle} variant="display" center color={OVER.ink} style={styles.endTitle}>{params.pasajes ? "Lectura terminada" : `Has leído${params.tema ? "\n" : " "}${key && !params.tema ? `«${story.title}»` : story.title}`}</Txt>
                {story.note && <Txt center color={OVER.ink}>{story.note}</Txt>}
                {story.question && <Txt variant="reading" center color={OVER.ink}>{story.question}</Txt>}
                {premium && (key || canAsk) && <Button onPress={() => { if (key) talk.begin(key); else talk.setQuote(slide.ref); router.dismissTo("/hablar"); }}>Preguntar sobre esto</Button>}
                {story.next
                  ? <Button kind={premium ? "white" : "main"} onPress={() => router.replace({ pathname: "/historia", params: story.next!.params })}>{`Seguir con ${story.next.label}`}</Button>
                  : <Button kind="white" onPress={again}>Volver a leer</Button>}
                <Button kind="white" onPress={close}>Cerrar</Button>
              </View>
            </Animated.View>
          )}
        </Animated.View>
      </GestureDetector>
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: OVER.black },
  missing: { alignItems: "center", justifyContent: "center", gap: 20, padding: 30 },
  sheet: { flex: 1, overflow: "hidden", backgroundColor: OVER.black },
  zones: { ...StyleSheet.absoluteFill, flexDirection: "row" },
  before: { width: "32%" },
  after: { flex: 1 },
  column: { flex: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  head: { flexDirection: "row", alignItems: "center", gap: 2, paddingLeft: 18, paddingRight: 6, paddingTop: 8 },
  name: { fontFamily: fonts.black, lineHeight: 22 },
  grow: { flex: 1, paddingLeft: 8 },
  label: { paddingHorizontal: 18, paddingBottom: 18 },
  foot: { flexDirection: "row", alignItems: "center", paddingLeft: 18, paddingRight: 6 },
  input: { flex: 1, minWidth: 0, minHeight: 50, borderRadius: 25, borderWidth: 2, borderColor: OVER.ink, backgroundColor: "rgba(0,0,0,0.5)", color: OVER.ink, paddingHorizontal: 19, paddingVertical: 8, fontFamily: fonts.text, fontSize: 17 },
  end: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(0,0,0,0.76)", alignItems: "center", justifyContent: "center", padding: 28 },
  endColumn: { width: "100%", maxWidth: 420, gap: 12 },
  endTitle: { marginBottom: 6 },
});
