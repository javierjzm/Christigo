import { Pressable, StyleSheet, View } from "react-native";
import { Icon } from "@/components/icon";
import { Block, StackScreen } from "@/components/screen";
import { SizePicker } from "@/components/size-picker";
import { Txt } from "@/components/text";
import { RATES, setReadingPrefs, useReadingPrefs } from "@/lib/reading-prefs";
import { GUTTER, useTheme } from "@/theme";

export default function ReadingScreen() {
  const theme = useTheme();
  const prefs = useReadingPrefs();
  return (
    <StackScreen>
      <Block>
        <Txt variant="heading">Tamaño de la letra</Txt>
        <SizePicker />
      </Block>
      <Block gap={4}>
        <Txt variant="heading">Velocidad de la voz</Txt>
        <Txt variant="small">La que oyes al tocar «Escuchar».</Txt>
      </Block>
      <View accessibilityRole="radiogroup">
        {RATES.map((r) => (
          <Pressable key={r.value} accessibilityRole="radio" aria-checked={prefs.rate === r.value} onPress={() => setReadingPrefs({ rate: r.value })}
            style={({ pressed }) => [styles.rate, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}>
            <Txt variant="strong" style={styles.grow}>{r.label}</Txt>
            {prefs.rate === r.value && <Icon name="check" color={theme.ink} size={22} />}
          </Pressable>
        ))}
      </View>
      <Block><Txt variant="small">El contraste y el modo oscuro siguen los ajustes de tu teléfono. Si allí también has ampliado la letra, se suman.</Txt></Block>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  rate: { minHeight: 60, paddingHorizontal: GUTTER, flexDirection: "row", alignItems: "center", borderBottomWidth: 1.5 },
  grow: { flex: 1 },
});
