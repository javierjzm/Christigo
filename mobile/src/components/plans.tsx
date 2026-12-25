import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MESSAGES_PER_DAY, PLANS } from "@/data/plans";
import { effects } from "@/data/quiz";
import { useBigText } from "@/lib/access";
import { setPlan, usePlan, type Interval } from "@/lib/offer";
import { useDemoSubscription, useEnded, useMe } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { useSession } from "@/lib/session";
import { useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";
import { Button } from "./button";
import { Hero } from "./hero";
import { Icon } from "./icon";
import { Medal } from "./picture";
import { ErrorNote } from "./state";
import { Txt } from "./text";

const OPTIONS: { id: Interval; name: string; price: string; detail: string }[] = [
  { id: "year", name: "Anual", price: "59,99 € al año", detail: "Un pago al año. Sale a 5 € al mes." },
  { id: "month", name: "Mensual", price: "9,99 € al mes", detail: "Se paga y se renueva cada mes." },
];
const names = PLANS.filter((p) => p.premium).map((p) => `«${p.name}»`);

type Props = {
  onBought: () => void;
  /** Al acabar el quiz, la salida para quien solo quiere leer. */
  onSkip?: () => void;
};

/** Qué incluye el plan, cuánto cuesta y cómo seguir sin él. */
export function Plans({ onBought, onSkip }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const big = useBigText();
  const { signedIn } = useSession();
  const me = useMe().data;
  const { answers, topics, source } = useReader();
  const ended = useEnded() !== null;
  const buy = useDemoSubscription();
  const interval = usePlan();
  const [first] = useRoute().stages;
  const price = OPTIONS.find((o) => o.id === interval)!.price;
  const mine = effects(answers).slice(0, 3);
  // Sin sitio, los botones van al final de la página y no tapan lo que se está leyendo.
  const loose = big || height < 480;
  /** En un teléfono bajo, la nota del botón va con las opciones. */
  const tight = !loose && height < 620;
  const note = !signedIn ? "Primero creas tu cuenta. No pagas nada hasta confirmarlo." : me?.demoBilling ? "Compra simulada, solo en desarrollo: no se cobra nada." : "";

  const foot = (
    <View style={[styles.foot, { paddingBottom: insets.bottom + 8 }, !loose && { borderTopWidth: 1.5, borderColor: theme.line }]}>
      <ErrorNote error={buy.error} />
      {!signedIn ? (
        <Button onPress={() => router.push({ pathname: "/entrar", params: { modo: "crear", motivo: "plan" } })}>{`Contratar por ${price}`}</Button>
      ) : me?.demoBilling ? (
        <Button busy={buy.isPending} onPress={() => buy.mutate(interval, { onSuccess: onBought })}>{`Pagar ${price}`}</Button>
      ) : <Txt variant="strong" center>Todavía no se puede contratar desde la app.</Txt>}
      {note !== "" && !tight && <Txt variant="small" center>{note}</Txt>}
      {onSkip && <Button small kind="text" style={styles.skip} disabled={buy.isPending} onPress={onSkip}>Seguir sin IA, solo para leer</Button>}
    </View>
  );
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: loose || onSkip ? 20 : 12 }}>
        <Hero low art={first.art} title={ended ? "Tu camino sigue guardado" : "Tu camino está listo"} text={ended ? "Vuelve a Premium para seguir donde lo dejaste." : topics.length ? first.why : "Empieza por tres pasajes cortos. Después eliges tú."} />
        <View style={styles.column}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Forma de pago" style={[styles.options, big && styles.stack]}>
            {OPTIONS.map((o) => {
              const on = interval === o.id;
              return (
                <Pressable key={o.id} accessibilityRole="radio" aria-checked={on} accessibilityLabel={`${o.name}, ${o.price}. ${o.detail}`} onPress={() => setPlan(o.id)}
                  style={[styles.option, !big && styles.half, { borderColor: on ? theme.ink : theme.ringDone }]}>
                  <View style={styles.name}>
                    <Txt variant="strong" style={styles.grow}>{o.name}</Txt>
                    <View style={[styles.dot, { borderColor: on ? theme.ink : theme.muted, backgroundColor: on ? theme.ink : "transparent" }]}>{on && <Icon name="check" color={theme.page} size={14} />}</View>
                  </View>
                  <Txt variant="strong">{o.price}</Txt>
                  <Txt variant="small">{o.detail}</Txt>
                </Pressable>
              );
            })}
          </View>
          {tight && note !== "" && <Txt variant="small" style={styles.note}>{note}</Txt>}
          <View style={[styles.path, big && styles.tall]}>
            {!big && <View style={[styles.thread, { backgroundColor: theme.ring }]} />}
            {first.steps.map((step) => (
              <View key={step.key} style={big ? styles.line : styles.stop}>
                <View style={[styles.medal, { borderColor: theme.page, backgroundColor: theme.page }]}><Medal art={step.art} size={58} /></View>
                <Txt variant="strong" center={!big} style={big ? styles.grow : styles.stopName}>{step.title}</Txt>
              </View>
            ))}
          </View>
          <View style={styles.block}>
            <Txt variant="title">Con Premium</Txt>
            <Point title="Un camino paso a paso">Lees un pasaje corto y lo hablamos. Al acabar una etapa, eliges la siguiente.</Point>
            <Point title="Una IA que te contesta a tu manera">
              {source !== "none" && mine.length ? mine.join(" ") : "Pregunta lo que quieras. Verás de qué versículos sale cada respuesta."}
            </Point>
            <Point title={`${MESSAGES_PER_DAY} preguntas al día`}>Sobre lo que lees o sobre cualquier otra parte de la Biblia.</Point>
            <Point title={`${names.length} recorridos más`}>{`${names.slice(0, -1).join(", ")} y ${names.at(-1)}.`}</Point>
          </View>
          <View style={styles.block}>
            <Txt>Se renueva solo hasta que lo canceles. Se cancela con un toque en Tú, Premium, y lo conservas hasta el final de lo pagado.</Txt>
            <Txt>Sin plan lees gratis la Biblia entera, las historias y los pasajes de hoy.</Txt>
            {!signedIn && <Button kind="text" style={styles.left} onPress={() => router.push({ pathname: "/entrar", params: { motivo: "plan" } })}>Ya tengo cuenta</Button>}
          </View>
        </View>
        {loose && foot}
      </ScrollView>
      {!loose && foot}
    </View>
  );
}

function Point({ title, children }: { title: string; children: string }) {
  const theme = useTheme();
  return (
    <View style={styles.point}>
      <Icon name="check" color={theme.ink} size={18} style={styles.check} />
      <View style={styles.grow}>
        <Txt variant="strong">{title}</Txt>
        <Txt color={theme.muted}>{children}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flex: 1, gap: 2 },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  path: { flexDirection: "row", paddingHorizontal: 10, paddingTop: 20, paddingBottom: 4 },
  tall: { flexDirection: "column", paddingHorizontal: GUTTER, gap: 10 },
  // El hilo pasa por el centro de las tres medallas.
  thread: { position: "absolute", top: 51.5, left: "20%", right: "20%", height: 3 },
  stop: { flex: 1, alignItems: "center", gap: 7, paddingHorizontal: 4 },
  line: { flexDirection: "row", alignItems: "center", gap: 14 },
  medal: { borderWidth: 4, borderRadius: 33 },
  stopName: { fontSize: 16, lineHeight: 20 },
  block: { paddingHorizontal: GUTTER, paddingVertical: 20, gap: 14 },
  point: { flexDirection: "row", gap: 11 },
  check: { marginTop: 3 },
  options: { flexDirection: "row", paddingHorizontal: GUTTER, paddingTop: 16, gap: 10 },
  stack: { flexDirection: "column" },
  option: { borderWidth: 2, borderRadius: 17, padding: 14, gap: 2 },
  half: { flex: 1 },
  name: { flexDirection: "row", alignItems: "center", gap: 8 },
  note: { paddingHorizontal: GUTTER, paddingTop: 10 },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  left: { alignSelf: "flex-start", paddingHorizontal: 0 },
  foot: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 8, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  skip: { alignSelf: "center" },
});
