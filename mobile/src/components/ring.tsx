import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import type { ArtId } from "@/lib/art";
import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { Medal } from "./picture";
import { Txt } from "./text";

const SIZE = 80;
const R = 37.5;
const LENGTH = 2 * Math.PI * R;

/** Perfil en una fila de Leer. El anillo tiene un tramo por parte: rojo y grueso si falta por leer, gris y fino si ya está. */
export function Ring({ name, art, done, locked = false, onPress }: { name: string; art: ArtId; done: boolean[]; locked?: boolean; onPress: () => void }) {
  const theme = useTheme();
  const n = done.length;
  const gap = n > 1 ? 7 : 0;
  const read = done.filter(Boolean).length;
  const state = locked ? "Parte de Premium" : read === n ? "Leída" : n > 1 ? `${read} de ${n} partes leídas` : "Sin leer";
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${state}`} onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <View style={styles.ring}>
        <Svg width={SIZE} height={SIZE} style={styles.turned}>
          {done.map((d, i) => (
            <Circle key={i} cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={d ? theme.ringDone : theme.ring} strokeWidth={d ? 2 : 4} strokeLinecap={n > 1 ? "round" : "butt"}
              strokeDasharray={[LENGTH / n - gap, LENGTH]} strokeDashoffset={-((LENGTH / n) * i + gap / 2)} />
          ))}
        </Svg>
        <Medal art={art} size={66} />
        {locked && <View style={[styles.lock, { backgroundColor: theme.page }]}><Icon name="lock" color={theme.ink} size={15} /></View>}
      </View>
      <Txt variant="small" center color={theme.ink} numberOfLines={3} maxFontSizeMultiplier={1.4} style={styles.name}>{name}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { width: 84, alignItems: "center", gap: 6 },
  pressed: { opacity: 0.65 },
  ring: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  turned: { position: "absolute", transform: [{ rotate: "-90deg" }] },
  lock: { position: "absolute", right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  name: { fontFamily: "Gabarito_700Bold", fontSize: 14.5, lineHeight: 17.5 },
});
