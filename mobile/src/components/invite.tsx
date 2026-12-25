import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { momentOf, opening, usePrices } from "@/lib/offer";
import { placeOf } from "@/lib/route";
import type { Step } from "@/lib/steps";
import { useRoute } from "@/lib/use-route";
import { useTheme } from "@/theme";
import { Button } from "./button";
import { Icon } from "./icon";
import { Txt } from "./text";

/** Una por sesión: cómo empieza la explicación de hoy, qué añade Premium y su precio. Se pasa con el botón de abajo, como las demás. */
export function Invite({ step }: { step: Step }) {
  const theme = useTheme();
  const price = usePrices();
  const { parts, done, count } = useRoute();
  const stage = placeOf(parts, step.key)?.stage;
  const again = done(step.key);
  const last = stage?.steps.every((s) => s.key === step.key || done(s.key)) && !again;
  const text = momentOf({ count: again || !stage ? 0 : count + 1, stage: stage && last ? { name: stage.name, days: stage.steps.length } : undefined });
  return (
    <>
      <Txt variant="title">Qué significa</Txt>
      <Txt variant="heading">{step.why}</Txt>
      <Txt variant="reading">{opening(step.meaning!)}</Txt>
      <View style={[styles.box, { backgroundColor: theme.panel }]}>
        <View style={styles.locked}>
          <Icon name="lock" color={theme.ink} size={22} />
          <Txt variant="heading" style={styles.grow}>El resto, con Premium</Txt>
        </View>
        <Txt>{text}</Txt>
        <Txt variant="strong">{`${price.month} o ${price.year}`}</Txt>
        <Button kind="strong" onPress={() => router.push("/premium")}>Ver Premium</Button>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  box: { borderRadius: 22, padding: 18, gap: 12, marginTop: 6 },
  locked: { flexDirection: "row", alignItems: "center", gap: 9 },
});
