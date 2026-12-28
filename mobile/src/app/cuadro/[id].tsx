import { router, useLocalSearchParams } from "expo-router";
import { Platform, Share, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Brand } from "@/components/brand";
import { Button } from "@/components/button";
import { Painting, Pieces } from "@/components/painting";
import { Block, StackScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { useScale } from "@/lib/access";
import { canvasHeight, canvasOf, piecesOf, type Canvas } from "@/lib/paint";
import { listed, type Stage } from "@/lib/route";
import { useShareImage } from "@/lib/share-image";
import { useRoute } from "@/lib/use-route";
import { fonts, GUTTER, MAX_WIDTH } from "@/theme";

/** Margen blanco de la imagen que se comparte. */
const PADDING = 12;

/** Un cuadro del viaje, a la vista entero. Terminado, se puede guardar o compartir. */
export default function PaintingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { parts, done } = useRoute();
  const stage = parts.flatMap((p) => p.stages).find((s) => s.id === id);
  if (!stage) return <StackScreen><Block><Txt>Este cuadro no existe.</Txt></Block></StackScreen>;
  const canvas = canvasOf(stage, done);
  return <StackScreen>{canvas.whole ? <Finished canvas={canvas} stage={stage} /> : <Unfinished canvas={canvas} stage={stage} />}</StackScreen>;
}

function Unfinished({ canvas, stage }: { canvas: Canvas; stage: Stage }) {
  const { height } = useWindowDimensions();
  const scale = useScale();
  return (
    <Block gap={14}>
      <Painting canvas={canvas} height={canvasHeight(height, scale, 0.5)} />
      <Pieces canvas={canvas} />
      <Txt variant="strong">{`${stage.name}. ${piecesOf(canvas)}`}</Txt>
      <Title canvas={canvas} />
      <Txt>{`Te falta pintar ${listed(canvas.missing)}. Cada lectura de esta etapa pinta un trozo.`}</Txt>
      <Button onPress={() => router.navigate({ pathname: "/etapa/[id]", params: { id: stage.id } })}>Ver las lecturas</Button>
    </Block>
  );
}

function Finished({ canvas, stage }: { canvas: Canvas; stage: Stage }) {
  const { width, height } = useWindowDimensions();
  const { view, busy, send } = useShareImage();
  // El navegador no comparte archivos en todas partes.
  const share = () => void (Platform.OS === "web" ? Share.share({ message: `He pintado «${canvas.title}» leyendo la Biblia con Christigo.` }).catch(() => {}) : send());
  return (
    <Block gap={14}>
      {/* Lo que se ve es la imagen que sale. */}
      <View ref={view} collapsable={false} style={styles.sheet}>
        <Painting canvas={canvas} height={canvasHeight(height, 1, 0.55)} width={Math.min(width, MAX_WIDTH) - (GUTTER + PADDING) * 2} />
        <View style={styles.foot}>
          <Text allowFontScaling={false} style={styles.name}>{canvas.title}</Text>
          <Text allowFontScaling={false} style={styles.credit}>{canvas.credit}</Text>
          <Brand color="#0e0f12" />
        </View>
      </View>
      <Txt variant="strong">{`Has terminado este cuadro con las lecturas de «${stage.name}».`}</Txt>
      <Button icon="share" busy={busy} onPress={share}>Guardar o compartir</Button>
    </Block>
  );
}

const Title = ({ canvas }: { canvas: Canvas }) => (
  <View>
    <Txt variant="heading">{canvas.title}</Txt>
    <Txt variant="small">{canvas.credit}</Txt>
  </View>
);

const styles = StyleSheet.create({
  // Los colores no cambian de noche: la imagen la ve otra persona.
  sheet: { alignSelf: "center", backgroundColor: "#ffffff", padding: PADDING, gap: 12, borderRadius: 8 },
  foot: { gap: 4 },
  name: { fontFamily: fonts.black, fontSize: 21, lineHeight: 26, color: "#0e0f12" },
  credit: { fontFamily: fonts.text, fontSize: 16, lineHeight: 21, color: "#5d616b", paddingBottom: 8 },
});
