import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View, type TextInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AskButton } from "@/components/ask-button";
import { Bar } from "@/components/bar";
import { Button } from "@/components/button";
import { CardFoot, CardFrame, CardHead, Passage } from "@/components/card-frame";
import { Chat, useStepIdeas } from "@/components/chat";
import { IconButton } from "@/components/icon-button";
import { Invite } from "@/components/invite";
import { Picture } from "@/components/picture";
import { Txt } from "@/components/text";
import { Toast } from "@/components/toast";
import { focusOn, useScale } from "@/lib/access";
import { formatRef, passageText } from "@/lib/bible";
import { cardsOf, readPlace, savePlace, type Card, type Place, paragraphs } from "@/lib/cards";
import { stepByKey, type Step } from "@/lib/steps";
import { usePremium } from "@/lib/queries";
import { isWhole, placeOf } from "@/lib/route";
import { sharePassage } from "@/lib/share";
import { pictureHeight, shotOf } from "@/lib/story";
import { useTalk } from "@/lib/talk";
import { useDaily } from "@/lib/use-daily";
import { pageAt, usePages } from "@/lib/use-pages";
import { useReminder } from "@/lib/use-reminder";
import { useFinishStep, useRoute } from "@/lib/use-route";
import { useSaved } from "@/lib/use-saved";
import { GUTTER, MAX_WIDTH, OVER, useTheme } from "@/theme";

const leave = () => { if (router.canGoBack()) router.back(); else router.replace("/hoy"); };

/** El día: unas pocas tarjetas, una detrás de otra. "clave" abre un día concreto; "verso", desde el aviso, empieza por el versículo. */
export default function SessionScreen() {
  const theme = useTheme();
  const { clave, verso } = useLocalSearchParams<{ clave?: string; verso?: string }>();
  const { next } = useRoute();
  const [key, setKey] = useState(clave ?? next?.key);
  const [ended, setEnded] = useState(false);
  const step = stepByKey(key ?? "");
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
      {!step ? (
        <View style={styles.missing}>
          <Txt variant="heading" center>{key ? "Esta lectura no existe." : "Has terminado el viaje."}</Txt>
          <Button onPress={leave}>Volver</Button>
        </View>
      ) : ended ? <Ended step={step} onNext={(to) => { setKey(to.key); setEnded(false); }} />
        : <Cards key={step.key} step={step} fromVerse={verso !== undefined} onEnd={() => setEnded(true)} />}
      <Toast />
    </View>
  );
}

function Cards({ step, fromVerse, onEnd }: { step: Step; fromVerse: boolean; onEnd: () => void }) {
  const theme = useTheme();
  const premium = usePremium();
  const talk = useTalk();
  const daily = useDaily();
  const finishStep = useFinishStep();
  const { parts } = useRoute();
  const pages = usePages({ dia: step.key })!.pages;
  /** Dónde se quedó, si es de esta lectura. El versículo solo sale el día en que está sin leer. */
  const [start] = useState(() => {
    const saved = readPlace();
    const mine = saved?.key === step.key ? saved : null;
    const verse = !daily.read ? daily.step.key : mine?.verse ?? null;
    const card: Card = mine && !(fromVerse && verse) ? mine.card : verse ? "verse" : step.note ? "setting" : "reading";
    return { verse, card, at: mine?.at ?? "" };
  });
  const verse = start.verse ? stepByKey(start.verse) : undefined;
  const cards = cardsOf(step, verse !== undefined, premium);
  const [now, setNow] = useState<{ card: Card; at: string }>(start);
  // Al contratar o terminar Premium cambian las tarjetas: se vuelve a la lectura.
  const card = cards.includes(now.card) ? now.card : "reading";
  const index = cards.indexOf(card);
  const page = Math.max(0, pageAt(pages, now.at));
  const onPage = card === "reading" ? page : 0;

  const spot: Place = { key: step.key, verse: start.verse, card, at: pages[page].ref, part: index + 1, of: cards.length };
  const code = JSON.stringify(spot);
  useEffect(() => { savePlace(JSON.parse(code) as Place); }, [code]);

  const finish = () => {
    finishStep(step.key, placeOf(parts, step.key) !== null);
    talk.reset();
    savePlace(null);
    onEnd();
  };
  const go = (by: 1 | -1) => {
    if (card === "reading" && pages[page + by]) return setNow({ card, at: pages[page + by].ref });
    if (card === "verse" && by === 1 && verse && !daily.read && daily.step.key === verse.key) {
      daily.finish();
      finishStep(verse.key, false);
    }
    const to = cards[index + by];
    if (!to) return finish();
    // Al volver a la lectura se cae en su última página.
    setNow({ card: to, at: by === 1 && to === "reading" ? pages[0].ref : by === -1 && to === "reading" ? pages.at(-1)!.ref : now.at });
  };
  const head = {
    place: `Parte ${index + 1} de ${cards.length}`,
    value: (index + (card === "reading" ? (onPage + 1) / pages.length : 1)) / cards.length,
    onClose: leave,
  };
  const foot = <CardFoot next={card === "close" ? "Terminar" : card === "invite" ? "Seguir leyendo" : "Siguiente"} onNext={() => go(1)} onBack={index > 0 || onPage > 0 ? () => go(-1) : undefined} />;
  const frame = { ...head, id: `${card}${onPage}`, foot };

  if (card === "talk") return <Talking step={step} head={<CardHead {...head} />} foot={foot} />;
  if (card === "verse" && verse) {
    return (
      <CardFrame {...frame} shot={shotOf(verse.art)} speech={passageText(verse.ref)}>
        <Txt variant="title">Versículo de hoy</Txt>
        <Txt variant="reading">{passageText(verse.ref)}</Txt>
        <Txt variant="strong" color={theme.mark}>{formatRef(verse.ref)}</Txt>
        <Keep passage={verse.ref} />
        {verse.note && <Txt>{verse.note}</Txt>}
      </CardFrame>
    );
  }
  if (card === "setting") {
    return (
      <CardFrame {...frame} shot={shotOf(step.art)} speech={step.note}>
        <Txt variant="title">Para situarte</Txt>
        <Txt variant="reading">{step.note}</Txt>
        <Txt>{`Ahora vas a leer ${formatRef(step.ref)}.`}</Txt>
      </CardFrame>
    );
  }
  if (card === "meaning") {
    return (
      <CardFrame {...frame} speech={`${step.why}. ${step.meaning}`}>
        <Txt variant="title">Qué significa</Txt>
        <Txt variant="heading">{step.why}</Txt>
        {paragraphs(step.meaning!).map((text) => <Txt key={text} variant="reading">{text}</Txt>)}
        <Txt variant="small">Explicación preparada por Christigo.</Txt>
      </CardFrame>
    );
  }
  if (card === "invite") return <CardFrame {...frame}><Invite step={step} /></CardFrame>;
  if (card === "close") {
    return (
      <CardFrame {...frame} shot={shotOf(step.art)} speech={step.question}>
        <Txt variant="title">Para llevarte</Txt>
        <Txt variant="reading">{step.question}</Txt>
        <Txt>Piénsalo hoy cuando tengas un momento. No hay que contestar.</Txt>
        <Keep passage={step.ref} />
      </CardFrame>
    );
  }
  return (
    <CardFrame {...frame} strip shot={pages[page].shot} speech={pages[page].verses.map((v) => v.text).join(" ")} onHeard={() => { if (pages[page + 1]) go(1); }}>
      {page === 0 && <Txt variant="title">{step.title}</Txt>}
      <Passage page={pages[page]} index={page} count={pages.length} />
      <View style={styles.keep}><AskButton passage={pages[page].ref} /></View>
    </CardFrame>
  );
}

/** Guardar un pasaje, compartirlo o preguntar por él. */
function Keep({ passage }: { passage: string }) {
  const { saved, toggle } = useSaved(passage);
  return (
    <View style={styles.keep}>
      <IconButton icon={saved ? "saved" : "save"} word={saved ? "Guardado" : "Guardar"} label={saved ? "Guardado. Toca para quitarlo" : `Guardar ${formatRef(passage)}`} onPress={toggle} />
      <IconButton icon="share" word="Compartir" label={`Compartir ${formatRef(passage)}`} onPress={() => void sharePassage(passage)} />
      <AskButton passage={passage} />
    </View>
  );
}

function Talking({ step, head, foot }: { step: Step; head: ReactNode; foot: ReactNode }) {
  const talk = useTalk();
  const ideas = useStepIdeas(step.key, 2);
  const begin = useEffectEvent(() => talk.begin(step.key));
  useEffect(() => { begin(); }, [step.key]);
  const { bottom } = useSafeAreaInsets();
  return (
    <Chat
      inStep starts={ideas} bottom={bottom + 2} head={head} foot={foot}
      intro={(
        <View style={styles.intro}>
          <Txt variant="title">¿Lo hablamos?</Txt>
          <Txt>{`Pregunta lo que quieras sobre ${formatRef(step.ref)}. Si no te apetece, toca «Siguiente».`}</Txt>
        </View>
      )}
    />
  );
}

/** El día, hecho: cuánto se lleva y qué viene. Lo primero es poder parar. */
function Ended({ step, onNext }: { step: Step; onNext: (step: Step) => void }) {
  const insets = useSafeAreaInsets();
  const { parts, done, next, count, total } = useRoute();
  const picture = pictureHeight(useWindowDimensions().height, useScale()) > 0;
  const reminder = useReminder();
  const title = useRef<TextInstance>(null);
  useEffect(() => focusOn(title), []);
  const at = placeOf(parts, step.key);
  return (
    <View style={[styles.fill, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.ended}>
        {picture && <View style={styles.art}><Picture art={step.art} /></View>}
        <Txt ref={title} variant="display">Por hoy está hecho</Txt>
        {at && isWhole(at.stage, done) && <Txt variant="heading">{`Has terminado «${at.stage.name}».`}</Txt>}
        <View style={styles.count}>
          <Txt variant="strong">{`${count} de ${total} días hechos`}</Txt>
          <Bar value={count / total} />
        </View>
        <Txt>{next ? `Mañana: «${next.title}»` : "Has terminado el viaje entero. La Biblia sigue aquí cuando quieras."}</Txt>
        {reminder === null && Platform.OS !== "web" && (
          <View style={styles.remind}>
            <Txt>¿Quieres que te avise mañana? Te llega el versículo del día, a tu hora.</Txt>
            <Button kind="text" small icon="bell" style={styles.left} onPress={() => router.push("/recordatorio")}>Elegir la hora</Button>
          </View>
        )}
      </ScrollView>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        <Button onPress={() => router.dismissTo("/hoy")}>Volver a Hoy</Button>
        {next && <Button kind="soft" onPress={() => onNext(next)}>Seguir con el siguiente</Button>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20, padding: 30 },
  keep: { flexDirection: "row", flexWrap: "wrap", marginLeft: -11 },
  intro: { gap: 8 },
  ended: { padding: GUTTER, gap: 16, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  art: { height: 200, borderRadius: 22, overflow: "hidden", backgroundColor: OVER.onLabel },
  count: { gap: 8 },
  remind: { gap: 4 },
  left: { alignSelf: "flex-start", paddingHorizontal: 0 },
  actions: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 12, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
