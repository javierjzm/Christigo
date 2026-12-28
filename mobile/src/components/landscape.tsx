import { Image } from "expo-image";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { useMoreContrast } from "@/lib/access";
import { PART_LAND } from "@/lib/art";
import { MAX_WIDTH, OVER, themeFor } from "@/theme";
import { Icon } from "./icon";
import { Picture } from "./picture";
import { Txt } from "./text";

const WALKER = require("../../assets/walker.webp");
const WALKER_RATIO = 820 / 735;

type Props = { part: string; name: string; state: string; whole: boolean; here: boolean; open: boolean; onPress: () => void };

/** Una parte del viaje como paisaje a todo el ancho. En la que se está, más alto y con quien camina encima. */
export function Landscape({ part, name, state, whole, here, open, onPress }: Props) {
  const { width, height } = useWindowDimensions();
  // La placa es blanca también en oscuro: va sobre un cuadro.
  const plate = themeFor(false, useMoreContrast());
  const land = PART_LAND[part];
  const walker = Math.min(230, Math.min(width, MAX_WIDTH) * 0.5);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${state}`} accessibilityHint={open ? "Oculta sus etapas" : "Enseña sus etapas"} aria-expanded={open} onPress={onPress}
      style={[styles.land, here && { minHeight: Math.min(250, Math.max(200, height * 0.3)) }]}>
      {({ pressed }) => (
        <>
          <Picture art={land.art} at={land.at} />
          {here && <Image source={WALKER} accessible={false} alt="" style={[styles.walker, { width: walker, height: walker / WALKER_RATIO }]} />}
          <View style={[styles.plate, pressed && styles.pressed]}>
            <View style={styles.words}>
              <Txt variant="strong" color={OVER.onLabel}>{name}</Txt>
              <View style={styles.state}>
                {whole && <Icon name="check" color={plate.success} size={18} />}
                <Txt variant={here ? "strong" : "small"} color={here ? plate.mark : whole ? plate.success : plate.muted} style={styles.small}>{state}</Txt>
              </View>
            </View>
            <Icon name={open ? "up" : "down"} color={OVER.onLabel} size={20} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  land: { minHeight: 122, justifyContent: "flex-end", alignItems: "flex-start", padding: 12, overflow: "hidden", backgroundColor: OVER.onLabel },
  walker: { position: "absolute", right: 0, bottom: -12 },
  plate: { maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 17, paddingLeft: 16, paddingRight: 14, paddingVertical: 9, backgroundColor: OVER.label },
  pressed: { opacity: 0.8 },
  words: { flexShrink: 1 },
  state: { flexDirection: "row", alignItems: "center", gap: 6 },
  small: { flexShrink: 1, fontSize: 17, lineHeight: 23 },
});
