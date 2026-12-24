import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { formatRef } from "@/lib/bible";
import { weekday } from "@/lib/dates";
import { excerpt } from "@/lib/feed";
import { usePremium } from "@/lib/queries";
import { useTalk } from "@/lib/talk";
import { useDaily } from "@/lib/use-daily";
import { useReminder } from "@/lib/use-reminder";
import { useTheme } from "@/theme";
import { Button } from "./button";
import { Icon } from "./icon";
import { Medal } from "./picture";
import { Txt } from "./text";

/** El versículo de hoy; "compact", en una fila. Si quedó sin leer, sigue aquí con algo nuevo: el contexto y después una pregunta. */
export function DailyCard({ compact }: { compact?: boolean }) {
  const theme = useTheme();
  const talk = useTalk();
  const premium = usePremium();
  const reminder = useReminder();
  const { step, read, since, turn } = useDaily();
  const name = formatRef(step.ref);
  const more = read ? "Leído. Mañana te espera otro." : turn === 1 ? step.note : turn === 2 ? step.question : undefined;
  const open = () => router.push({ pathname: "/historia", params: step.story });
  const discuss = () => { talk.begin(step.key); router.navigate("/hablar"); };
  const on = { backgroundColor: theme.page };
  const when = turn === 0 ? "Versículo de hoy" : turn === 1 ? "Sigue aquí desde ayer" : `Sigue aquí desde el ${weekday(since)}`;
  if (compact) {
    const state = read ? "Versículo de hoy, leído" : when;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`${state}: ${name}`} onPress={open} style={({ pressed }) => [styles.card, styles.head, { backgroundColor: pressed ? theme.press : theme.panel }]}>
        <Medal art={step.art} size={48} />
        <View style={styles.grow}>
          <Txt variant="small">{state}</Txt>
          <Txt variant="strong">{name}</Txt>
        </View>
        <Icon name={read ? "check" : "forward"} color={theme.muted} size={read ? 20 : 15} />
      </Pressable>
    );
  }
  return (
    <View style={[styles.card, { backgroundColor: theme.panel }]}>
      <View style={styles.head}>
        <Medal art={step.art} size={48} />
        <View style={styles.grow}>
          <Txt variant="small">{read ? "Versículo de hoy" : when}</Txt>
          <Txt variant="heading">{name}</Txt>
        </View>
      </View>
      <Txt variant="reading">{`«${excerpt(step.ref, 170).text}»`}</Txt>
      {more && <Txt color={theme.muted}>{more}</Txt>}
      <View style={styles.actions}>
        <Button small kind="soft" icon="story" style={on} accessibilityLabel={`Leer ${name}`} onPress={open}>{read ? "Releer" : "Leerlo"}</Button>
        {premium && <Button small kind="soft" icon="talk" style={on} accessibilityLabel={`Hablar sobre ${name}`} onPress={discuss}>Hablarlo</Button>}
        {!reminder && <Button small kind="text" icon="bell" onPress={() => router.push("/recordatorio")}>Avisarme cada día</Button>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, padding: 16, gap: 12 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  grow: { flex: 1 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
