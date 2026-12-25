import { router } from "expo-router";
import { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Hero } from "@/components/hero";
import { Block } from "@/components/screen";
import { Txt } from "@/components/text";
import { fullDate } from "@/lib/dates";
import { useEnded, useMe, usePremium } from "@/lib/queries";
import { setTold } from "@/lib/use-end-notice";
import { useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const leave = () => router.replace("/hoy");

/** Una vez, cuando termina Premium: qué se guarda, qué sigue siendo gratis y cómo volver. */
export default function EndedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const ended = useEnded();
  const premium = usePremium();
  const talks = useMe().data?.profile?.chatConsent ?? false;
  const { count, total, next, parts } = useRoute();
  const endsAt = ended?.endsAt;
  useEffect(() => { if (endsAt) setTold(endsAt); }, [endsAt]);
  // Se ha renovado mientras estaba abierta.
  useEffect(() => { if (premium) router.replace("/"); }, [premium]);
  const past = endsAt !== undefined && new Date(endsAt) <= new Date();
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      <ScrollView contentInsetAdjustmentBehavior="never">
        <Hero art={next?.art ?? parts[0].stages[0].art} title="Tu Premium ha terminado" text={past ? `Terminó el ${fullDate(endsAt)}.` : undefined} />
        <View style={styles.column}>
          <Block gap={6}>
            <Txt variant="heading">Tu viaje se queda guardado</Txt>
            <Txt>{`${count === 0 ? "Está como lo dejaste." : `Llevas ${count} de ${total} días.`}${next ? ` El siguiente es «${next.title}».` : ""}`}</Txt>
          </Block>
          {talks && (
            <Block gap={6}>
              <Txt variant="heading">Tus conversaciones también</Txt>
              <Txt>Puedes releerlas o borrarlas en Preguntar.</Txt>
            </Block>
          )}
          <Block gap={6}>
            <Txt variant="heading">Leer sigue siendo gratis</Txt>
            <Txt>La lectura y el versículo de cada día, y los 66 libros de la Biblia. Dejas de tener la explicación, la voz, las preguntas y las lecturas nuevas a tu medida.</Txt>
          </Block>
        </View>
      </ScrollView>
      <View style={[styles.column, styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        <Button onPress={() => router.replace("/premium")}>Volver a Premium</Button>
        <Button kind="soft" onPress={leave}>Seguir leyendo gratis</Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  foot: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 10 },
});
