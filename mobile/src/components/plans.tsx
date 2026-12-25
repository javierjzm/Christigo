import { router } from "expo-router";
import { Linking, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MESSAGES_PER_DAY } from "@/data/plans";
import { effects } from "@/data/quiz";
import { useBigText } from "@/lib/access";
import { setOffer, setPlan, usePlan, usePrices, type Interval } from "@/lib/offer";
import { useEnded } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { SERVER } from "@/lib/server";
import { useSession } from "@/lib/session";
import { useBuy, useRestore, useStoreMode } from "@/lib/use-purchase";
import { useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";
import { Button } from "./button";
import { Hero } from "./hero";
import { Icon } from "./icon";
import { Medal } from "./picture";
import { ErrorNote } from "./state";
import { Txt } from "./text";
import { say } from "./toast";

/** Las que publica Apple para las apps que no traen otras. */
const TERMS = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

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
  const { answers, topics, source } = useReader();
  const ended = useEnded() !== null;
  const { mode, error: storeError, retry } = useStoreMode();
  const buy = useBuy();
  const restore = useRestore();
  const prices = usePrices();
  const interval = usePlan();
  const { parts, total } = useRoute();
  const [first] = parts[0].stages;
  const options: { id: Interval; name: string; price: string; detail: string }[] = [
    { id: "year", name: "Anual", price: prices.year, detail: prices.yearly },
    { id: "month", name: "Mensual", price: prices.month, detail: "Se paga y se renueva cada mes." },
  ];
  const busy = buy.isPending || restore.isPending;
  const done = () => {
    if (signedIn) return onBought();
    // Al comprar sin cuenta, la app vuelve a empezar por la entrada, ya con Premium.
    setOffer(false);
    say("Ya tienes Premium");
  };
  const pay = async () => {
    restore.reset();
    const result = await buy.mutateAsync(interval).catch(() => null);
    if (result === "ready") done();
    if (result === "pending") say("Falta que lo apruebe quien gestiona tu cuenta de Apple. Premium se activará solo");
  };
  const recover = async () => {
    buy.reset();
    const found = await restore.mutateAsync().catch(() => null);
    if (found) done();
    if (found === false) say("En tu cuenta de Apple no hay ninguna suscripción activa de Christigo");
  };
  const mine = effects(answers).slice(0, 3);
  // Sin sitio, los botones van al final de la página y no tapan lo que se está leyendo.
  const loose = big || height < 480;
  /** En un teléfono bajo, la nota del botón va con las opciones. */
  const tight = !loose && height < 620;
  const note = mode === "apple" ? "Lo confirmas con Apple. No hace falta crear una cuenta." : mode === "demo" ? "Compra simulada, solo en desarrollo: no se cobra nada." : "";

  const foot = (
    <View style={[styles.foot, { paddingBottom: insets.bottom + 8 }, !loose && { borderTopWidth: 1.5, borderColor: theme.line }]}>
      <ErrorNote error={buy.error ?? restore.error ?? storeError} />
      {storeError ? <Button onPress={retry}>Reintentar</Button>
        : mode === "off" ? <Txt variant="strong" center>Todavía no se puede contratar desde la app.</Txt>
          : <Button busy={buy.isPending || !mode} disabled={busy} onPress={() => void pay()}>{`Contratar por ${prices[interval]}`}</Button>}
      {note !== "" && !tight && <Txt variant="small" center>{note}</Txt>}
      {onSkip && <Button small kind="text" style={styles.skip} disabled={busy} onPress={onSkip}>Seguir sin IA, solo para leer</Button>}
    </View>
  );
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: loose || onSkip ? 20 : 12 }}>
        <Hero low art={first.art} title={ended ? "Tu viaje sigue guardado" : "Tu viaje está listo"} text={ended ? "Puedes seguir leyendo gratis. Con Premium recuperas la explicación, la voz y las preguntas." : `${total} días por la Biblia. ${topics.length ? first.why : "Empieza por tres pasajes cortos."}`} />
        <View style={styles.column}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Forma de pago" style={[styles.options, big && styles.stack]}>
            {options.map((o) => {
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
            <Point title="La explicación de cada lectura">Qué significa lo que has leído, en lenguaje de hoy.</Point>
            <Point title="Escuchar en vez de leer">Cada lectura, su explicación y toda la Biblia de la app, en voz alta, con la voz de tu teléfono.</Point>
            <Point title="Una IA que te contesta a tu manera">
              {`${source !== "none" && mine.length ? mine.join(" ") : "Verás de qué versículos sale cada respuesta."} ${MESSAGES_PER_DAY} preguntas al día.`}
            </Point>
            <Point title="Lecturas elegidas para ti">Cuentas qué te pasa y te prepara de 3 a 7 días.</Point>
            <Point title="Recuerda lo que le cuentas">Solo si quieres. Lo ves, lo corriges y lo borras.</Point>
            <Point title="Un viaje a tu medida">Empieza por la parte que más te interesa, según tus respuestas.</Point>
          </View>
          <View style={styles.block}>
            {mode === "apple" && <Txt>Se cobra en tu cuenta de Apple. Para que no se renueve, cancélalo al menos 24 horas antes de que acabe el periodo.</Txt>}
            <Txt>Se renueva solo hasta que lo canceles. Para cancelarlo, entra en «Tú», toca «Premium» y después «Cancelar suscripción». Lo conservas hasta el final de lo pagado.</Txt>
            <Txt>Sin plan lees gratis la lectura y el versículo de cada día, y los 66 libros de la Biblia Reina-Valera. No trae los siete libros que añade la Biblia católica.</Txt>
            <View>
              {mode === "apple" && <Button kind="text" style={styles.left} busy={restore.isPending} disabled={busy} onPress={() => void recover()}>Restaurar compras</Button>}
              {!signedIn && <Button kind="text" style={styles.left} disabled={busy} onPress={() => router.push({ pathname: "/entrar", params: { motivo: "plan" } })}>Ya tengo cuenta</Button>}
              <Button kind="text" style={styles.left} onPress={() => void Linking.openURL(TERMS)}>Condiciones de uso</Button>
              <Button kind="text" style={styles.left} onPress={() => void Linking.openURL(`${SERVER}/privacidad`)}>Privacidad</Button>
            </View>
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
  stopName: { fontSize: 17, lineHeight: 21 },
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
