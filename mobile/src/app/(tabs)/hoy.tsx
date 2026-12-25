import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Bar } from "@/components/bar";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { Picture } from "@/components/picture";
import { Row } from "@/components/row";
import { TabScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { formatRef } from "@/lib/bible";
import { dayMinutes, usePlace } from "@/lib/cards";
import { usePremium } from "@/lib/queries";
import { placeOf } from "@/lib/route";
import { useDaily } from "@/lib/use-daily";
import { useOpenWidget } from "@/lib/use-open-notice";
import { useRoute } from "@/lib/use-route";
import { GUTTER, OVER, useTheme } from "@/theme";

const greeting = (hour: number) => (hour < 6 || hour >= 21 ? "Buenas noches" : hour < 14 ? "Buenos días" : "Buenas tardes");

/** Lo primero que se ve: la lectura de hoy, un botón y cuánto se lleva. */
export default function TodayScreen() {
  const theme = useTheme();
  useOpenWidget();
  const { parts, next, after, count, total, today } = useRoute();
  const premium = usePremium();
  const daily = useDaily();
  const place = usePlace();
  const half = next && place?.key === next.key && place.part > 1 ? place : null;
  const part = next && placeOf(parts, next.key)?.part;
  const rest = today && !half;
  return (
    <TabScreen title={greeting(new Date().getHours())}>
      <View style={styles.top}>
        <View style={styles.count}>
          <Txt variant="strong">{!next ? `${count} de ${total} días hechos` : rest ? `${count} de ${total} días hechos` : `Día ${count + 1} de ${total}. ${part!.name}`}</Txt>
          <Bar value={count / total} />
        </View>
        {next ? (
          <>
            {rest && (
              <View style={styles.done}>
                <Icon name="check" color={theme.success} size={26} />
                <Txt variant="title" style={styles.grow}>Por hoy está hecho</Txt>
              </View>
            )}
            <View style={styles.art}><Picture art={next.art} /></View>
            <View style={styles.words}>
              {rest && <Txt>Mañana:</Txt>}
              <Txt variant="title">{next.title}</Txt>
              <Txt>{`${formatRef(next.ref)}, unos ${dayMinutes(next, premium)} min`}</Txt>
              {half && <Txt variant="strong">{`Vas por la parte ${half.part} de ${half.of}`}</Txt>}
            </View>
            <Button kind={rest ? "soft" : "main"} onPress={() => router.push("/sesion")}>{half ? "Seguir" : rest ? "Hacerlo ya" : "Empezar"}</Button>
            {!rest && after && <Txt>{`Mañana: «${after.title}»`}</Txt>}
            {count === 0 && !half && <Txt>{`Cada día, una lectura corta${premium ? " con su explicación" : ""}. Avanzas a tu ritmo, parte por parte, y lo dejas cuando quieras.`}</Txt>}
          </>
        ) : (
          <>
            <Txt variant="title">Has terminado el viaje</Txt>
            <Txt>Puedes repetir la lectura que quieras o seguir con la Biblia.</Txt>
            <Button onPress={() => router.navigate("/viaje")}>Ver el viaje</Button>
          </>
        )}
      </View>
      {(rest || !next) && <Row title="Versículo de hoy" detail={formatRef(daily.step.ref)} onPress={() => router.push({ pathname: "/historia", params: { dia: daily.step.key } })} />}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  top: { paddingHorizontal: GUTTER, gap: 16, paddingBottom: 20 },
  count: { gap: 8 },
  done: { flexDirection: "row", alignItems: "center", gap: 10 },
  art: { height: 210, borderRadius: 22, overflow: "hidden", backgroundColor: OVER.onLabel },
  words: { gap: 3 },
});
