import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, View, type TextInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { CardFoot, CardFrame, Passage } from "@/components/card-frame";
import { IconButton } from "@/components/icon-button";
import { Txt } from "@/components/text";
import { Toast } from "@/components/toast";
import { focusOn } from "@/lib/access";
import { formatRef, parseRef } from "@/lib/bible";
import { saveLastChapter } from "@/lib/last-chapter";
import { markPart } from "@/lib/local";
import { usePremium } from "@/lib/queries";
import { sharePassage } from "@/lib/share";
import type { Story, StoryParams } from "@/lib/story";
import { useTalk } from "@/lib/talk";
import { useDaily } from "@/lib/use-daily";
import { pageAt, usePages } from "@/lib/use-pages";
import { useFinishReading, useFinishStep } from "@/lib/use-route";
import { useSaved } from "@/lib/use-saved";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const close = () => { if (router.canGoBack()) router.back(); else router.replace("/"); };

/** Un capítulo o un pasaje suelto, página a página. */
export default function StoryScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<StoryParams>();
  const story = usePages(params);
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
      {story ? <Reader key={JSON.stringify(params)} story={story} /> : (
        <View style={styles.missing}>
          <Txt variant="heading" center>Este pasaje no está en la Biblia de Christigo.</Txt>
          <Button onPress={close}>Volver</Button>
        </View>
      )}
      <Toast />
    </View>
  );
}

function Reader({ story }: { story: Story }) {
  const { pages, chapter, done } = story;
  const [at, setAt] = useState(pages[story.start].ref);
  const [ended, setEnded] = useState(false);
  const daily = useDaily();
  const finishStep = useFinishStep();
  const finishReading = useFinishReading();
  const index = Math.max(0, pageAt(pages, at));
  const page = pages[index];
  // Solo al leer un capítulo entero se recuerda para seguir por él.
  const [book, number] = done.kind === "part" && chapter ? [chapter.book, chapter.chapter] : ["", 0];
  useEffect(() => { if (book) void saveLastChapter({ book, chapter: number }); }, [book, number]);

  const finish = () => {
    setEnded(true);
    if (done.kind === "part") { markPart(done.key); finishReading(); }
    else if (done.kind === "step") {
      if (done.key === daily.step.key) daily.finish();
      finishStep(done.key, false);
    }
  };
  if (ended) return <Ended story={story} again={() => { setAt(pages[0].ref); setEnded(false); }} />;
  return (
    <CardFrame
      id={String(index)} place={pages.length > 1 ? `${story.title}, página ${index + 1} de ${pages.length}` : story.title} value={(index + 1) / pages.length} onClose={close}
      strip={pages.length > 1} shot={page.shot} speech={page.verses.map((v) => v.text).join(" ")}
      foot={<CardFoot next={index === pages.length - 1 ? "Terminar" : "Siguiente"} onNext={() => { if (pages[index + 1]) setAt(pages[index + 1].ref); else finish(); }} onBack={index > 0 ? () => setAt(pages[index - 1].ref) : undefined} />}
    >
      <Passage page={page} index={index} count={1} />
      <Actions passage={page.ref} chapter={chapter} />
    </CardFrame>
  );
}

function Actions({ passage, chapter }: { passage: string; chapter: Story["chapter"] }) {
  const talk = useTalk();
  const premium = usePremium();
  const { saved, toggle } = useSaved(passage);
  return (
    <View style={styles.tools}>
      <IconButton icon={saved ? "saved" : "save"} word={saved ? "Guardado" : "Guardar"} label={saved ? "Guardado. Toca para quitarlo" : `Guardar ${formatRef(passage)}`} onPress={toggle} />
      <IconButton icon="share" word="Compartir" label={`Compartir ${formatRef(passage)}`} onPress={() => void sharePassage(passage)} />
      {premium && <IconButton icon="talk" word="Preguntar" label={`Preguntar sobre ${formatRef(passage)}`} onPress={() => { talk.setQuote(passage); router.dismissTo("/hablar"); }} />}
      {chapter && (
        <IconButton icon="text" word="Ver el capítulo seguido"
          onPress={() => router.replace({ pathname: "/libro/[book]/[chapter]", params: { book: chapter.book, chapter: String(chapter.chapter), v: String(parseRef(passage)!.from) } })} />
      )}
    </View>
  );
}

function Ended({ story, again }: { story: Story; again: () => void }) {
  const insets = useSafeAreaInsets();
  const title = useRef<TextInstance>(null);
  useEffect(() => focusOn(title), []);
  return (
    <View style={[styles.fill, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.ended}>
        <Txt ref={title} variant="display">{`Has leído ${story.title}`}</Txt>
        {story.note && <Txt variant="reading">{story.note}</Txt>}
        {story.question && <Txt variant="reading">{story.question}</Txt>}
      </ScrollView>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        {story.next && <Button onPress={() => router.replace({ pathname: "/historia", params: story.next!.params })}>{`Seguir con ${story.next.label}`}</Button>}
        <Button kind={story.next ? "soft" : "main"} onPress={close}>Cerrar</Button>
        <Button kind="text" onPress={again}>Volver a leer</Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20, padding: 30 },
  tools: { flexDirection: "row", flexWrap: "wrap", marginLeft: -11 },
  ended: { flexGrow: 1, justifyContent: "center", padding: GUTTER, gap: 16, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  actions: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 12, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
