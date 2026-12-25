import type { ReactNode } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useScale } from "@/lib/access";
import { formatRef } from "@/lib/bible";
import type { Shot } from "@/lib/shots";
import { pictureHeight, stripHeight, type Page } from "@/lib/story";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";
import { Bar } from "./bar";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Listen } from "./listen";
import { Framed } from "./picture";
import { Txt } from "./text";

type HeadProps = { place: string; value: number; onClose: () => void; action?: ReactNode };

/** Arriba siempre, y sin moverse: salir, escuchar y por dónde se va. */
export function CardHead({ place, value, onClose, action }: HeadProps) {
  return (
    <View style={styles.head}>
      <View style={styles.tools}>
        <IconButton icon="close" word="Salir" label="Salir. Se guarda por dónde vas" onPress={onClose} />
        <View style={styles.grow} />
        {action}
      </View>
      <View style={styles.where} accessible accessibilityRole="progressbar" accessibilityLabel={place}>
        <Txt variant="strong">{place}</Txt>
        <Bar thin value={value} />
      </View>
    </View>
  );
}

type FootProps = { next: string; onNext: () => void; onBack?: () => void; busy?: boolean };

/** Abajo siempre: el paso siguiente y, si lo hay, el anterior. */
export function CardFoot({ next, onNext, onBack, busy }: FootProps) {
  // Los dos botones van juntos mientras quepan: apilados quitan sitio a la lectura.
  const narrow = useWindowDimensions().width / useScale() < 230;
  return (
    <View style={[styles.foot, narrow && styles.stack]}>
      {onBack && <Button kind="soft" onPress={onBack}>Atrás</Button>}
      <Button style={narrow ? undefined : styles.grow} busy={busy} onPress={onNext}>{next}</Button>
    </View>
  );
}

type Props = Omit<HeadProps, "action"> & {
  /** Cambia con cada tarjeta, para empezar arriba. */
  id: string;
  shot?: Shot;
  /** El cuadro como franja, para dejar sitio a la lectura. */
  strip?: boolean;
  /** Lo que se puede escuchar. */
  speech?: string;
  /** Al acabar de oírla, para pasar de página. */
  onHeard?: () => void;
  foot: ReactNode; children: ReactNode;
};

/** Una tarjeta: el cuadro arriba, el texto debajo sobre fondo liso y los botones al final. Nada avanza solo. */
export function CardFrame({ id, place, value, onClose, shot, strip, speech = "", onHeard, foot, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const picture = (strip ? stripHeight : pictureHeight)(height, useScale());
  return (
    <View style={[styles.fill, { backgroundColor: theme.page, paddingTop: insets.top }]}>
      <CardHead place={place} value={value} onClose={onClose}
        action={speech !== "" && <Listen text={speech} onEnd={onHeard} />} />
      <ScrollView key={id} style={styles.fill} contentContainerStyle={styles.column}>
        {shot && picture > 0 && <Framed shot={shot} style={{ height: picture }} />}
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <View style={[styles.bottom, { borderColor: theme.line, paddingBottom: insets.bottom + 12 }]}>{foot}</View>
    </View>
  );
}

/** Una página de lectura: dónde está y sus versículos, con su número. */
export function Passage({ page, index, count }: { page: Page; index: number; count: number }) {
  const theme = useTheme();
  return (
    <>
      <View style={styles.name}>
        <Txt variant="strong" color={theme.mark} accessibilityRole="header">{formatRef(page.ref)}</Txt>
        {count > 1 && <Txt variant="small">{`Página ${index + 1} de ${count}`}</Txt>}
      </View>
      {page.verses.map((v) => (
        <Txt key={v.number} variant="reading" accessibilityLabel={`Versículo ${v.number}. ${v.text}`}>
          <Txt variant="strong" color={theme.mark}>{`${v.number}  `}</Txt>{v.text.trim()}
        </Txt>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flex: 1 },
  head: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingBottom: 12 },
  tools: { flexDirection: "row", alignItems: "center", paddingLeft: 7, paddingRight: GUTTER, paddingTop: 6, paddingBottom: 4, minHeight: 62 },
  where: { paddingHorizontal: GUTTER, gap: 7 },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  body: { paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 28, gap: 14 },
  name: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", columnGap: 12 },
  bottom: { borderTopWidth: 1.5, paddingTop: 12, paddingHorizontal: GUTTER, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  foot: { flexDirection: "row", gap: 12 },
  stack: { flexDirection: "column-reverse" },
});
