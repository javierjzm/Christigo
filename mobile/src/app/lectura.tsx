import { Pressable, StyleSheet, View } from "react-native";
import { Icon } from "@/components/icon";
import { SwitchRow } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { RATES, setReadingPrefs, useReadingPrefs } from "@/lib/reading-prefs";
import { GUTTER, useTheme } from "@/theme";

export default function ReadingScreen() {
  const theme = useTheme();
  const prefs = useReadingPrefs();
  return (
    <StackScreen>
      <SwitchRow title="Pasar los versículos solos" detail="Si lo apagas, cada versículo espera a que toques." value={prefs.auto} onChange={(auto) => setReadingPrefs({ auto })} />
      <Block gap={4}><Txt variant="heading">Velocidad de la voz</Txt></Block>
      <View accessibilityRole="radiogroup">
        {RATES.map((r) => (
          <Pressable key={r.value} accessibilityRole="radio" aria-checked={prefs.rate === r.value} onPress={() => setReadingPrefs({ rate: r.value })}
            style={({ pressed }) => [styles.rate, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
            <Txt variant="strong" style={styles.grow}>{r.label}</Txt>
            {prefs.rate === r.value && <Icon name="check" color={theme.ink} size={20} />}
          </Pressable>
        ))}
      </View>
      <Block><Txt variant="small">El tamaño de la letra, el contraste, el modo oscuro y el movimiento siguen los ajustes de tu teléfono.</Txt></Block>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  rate: { minHeight: 56, paddingHorizontal: GUTTER, flexDirection: "row", alignItems: "center", borderBottomWidth: 1.5 },
  grow: { flex: 1 },
});
