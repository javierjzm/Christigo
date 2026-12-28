import { router } from "expo-router";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { Painting, Pieces } from "@/components/painting";
import { Row } from "@/components/row";
import { TabScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { useScale } from "@/lib/access";
import { formatRef } from "@/lib/bible";
import { dayMinutes, usePlace } from "@/lib/cards";
import { canvasHeight, canvasOf, piecesOf } from "@/lib/paint";
import { usePremium } from "@/lib/queries";
import { placeOf } from "@/lib/route";
import { useDaily } from "@/lib/use-daily";
import { useOpenWidget } from "@/lib/use-open-notice";
import { useRoute } from "@/lib/use-route";
import { GUTTER, useTheme } from "@/theme";

const greeting = (hour: number) => (hour < 6 || hour >= 21 ? "Buenas noches" : hour < 14 ? "Buenos días" : "Buenas tardes");

/** Lo primero que se ve: el cuadro que se está pintando, qué trozo toca hoy y un botón para empezar. */
export default function TodayScreen() {
  const theme = useTheme();
  useOpenWidget();
  const { height } = useWindowDimensions();
  const scale = useScale();
  const { parts, done, next, current, after, count, today } = useRoute();
  const premium = usePremium();
  const daily = useDaily();
  const place = usePlace();
  const half = next && place?.key === next.key && place.part > 1 ? place : null;
  const rest = today && !half;
  // Con lo de hoy hecho se enseña el cuadro en el que se ha pintado, aunque mañana empiece otro.
  const shown = (rest ? current : next) ?? next;
  const { stage } = (shown && placeOf(parts, shown.key)) ?? { stage: parts.at(-1)!.stages.at(-1)! };
  const canvas = canvasOf(stage, done);
  const coming = next && placeOf(parts, next.key)!.stage;
  return (
    <TabScreen title={greeting(new Date().getHours())}>
      <View style={styles.top}>
        <Painting canvas={canvas} height={canvasHeight(height, scale)} hint={!rest && next !== undefined} />
        {next && coming ? (
          <>
            <View style={styles.pieces}>
              <Pieces canvas={canvas} />
              <Txt variant="strong">{rest ? `${stage.name}. ${piecesOf(canvas)}` : `${stage.name}. Hoy pintas ${canvas.next}`}</Txt>
            </View>
            <View style={styles.words}>
              {rest && (
                <View style={styles.done}>
                  <Icon name="check" color={theme.success} size={26} />
                  <Txt variant="title" style={styles.grow}>Por hoy está hecho</Txt>
                </View>
              )}
              {rest ? <Txt>{coming.id === stage.id ? `Mañana pintas ${canvas.next}, con «${next.title}».` : `Mañana empiezas otro cuadro, «${coming.name}», con «${next.title}».`}</Txt> : (
                <>
                  <Txt variant="title">{next.title}</Txt>
                  <Txt>{`${formatRef(next.ref)}, unos ${dayMinutes(next, premium)} min`}</Txt>
                </>
              )}
              {half && <Txt variant="strong">{`Vas por la parte ${half.part} de ${half.of}`}</Txt>}
            </View>
            {rest && canvas.whole && <Button onPress={() => router.push({ pathname: "/cuadro/[id]", params: { id: stage.id } })}>Ver el cuadro entero</Button>}
            <Button kind={rest ? "soft" : "main"} onPress={() => router.push("/sesion")}>{half ? "Seguir" : rest ? "Seguir leyendo hoy" : "Empezar"}</Button>
            {count === 0 && !half ? <Txt>{`Cada etapa del viaje es un cuadro a lápiz. Cada día lees un poco${premium ? ", con su explicación," : ""} y pintas un trozo. Vas a tu ritmo.`}</Txt>
              : !rest && after && <Txt>{`Mañana: «${after.title}»`}</Txt>}
          </>
        ) : (
          <>
            <Txt variant="title">Has terminado el viaje</Txt>
            <Txt>Todos los cuadros están pintados. Puedes repetir la lectura que quieras o seguir con la Biblia.</Txt>
            <Button onPress={() => router.push("/cuadros")}>Ver tus cuadros</Button>
          </>
        )}
      </View>
      {(rest || !next) && <Row title="Versículo de hoy" detail={formatRef(daily.step.ref)} onPress={() => router.push({ pathname: "/historia", params: { dia: daily.step.key } })} />}
      {rest && <Row title="Tus cuadros" detail="Los terminados y los que faltan" onPress={() => router.push("/cuadros")} />}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  top: { paddingHorizontal: GUTTER, gap: 14, paddingBottom: 20 },
  pieces: { gap: 7 },
  done: { flexDirection: "row", alignItems: "center", gap: 10 },
  words: { gap: 3 },
});
