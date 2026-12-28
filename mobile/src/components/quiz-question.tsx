import type { Ref } from "react";
import { Pressable, StyleSheet, View, type TextInstance } from "react-native";
import { TOPIC_ART } from "@/lib/art";
import { useBigText } from "@/lib/access";
import { stepOptions, type Step } from "@/lib/quiz-steps";
import { usePrices } from "@/lib/offer";
import { usePremium } from "@/lib/queries";
import { OVER, useTheme } from "@/theme";
import { Badge } from "./badge";
import { Icon } from "./icon";
import { Picture, Shade } from "./picture";
import { Txt } from "./text";

type Props = { step: Step; chosen: string[]; onChange: (ids: string[]) => void; titleRef: Ref<TextInstance> };

/** Una pregunta con sus opciones. Lo elegido lleva una marca, además del color. */
export function QuizQuestion({ step, chosen, onChange, titleRef }: Props) {
  const theme = useTheme();
  const big = useBigText();
  const premium = usePremium();
  const price = usePrices();
  const plan = { month: `Con Premium, ${price.month}`, year: `Con Premium. Al año, ${price.year}` };
  const many = Boolean(step.max);
  const full = many && chosen.length >= step.max!;
  const press = (id: string) => {
    if (!many) return onChange([id]);
    if (chosen.includes(id)) return onChange(chosen.filter((c) => c !== id));
    if (!full) onChange([...chosen, id]);
  };
  const role = many ? "checkbox" : "radio";
  return (
    <>
      <Txt ref={titleRef} variant="display">{step.title}</Txt>
      {step.hint && <Txt color={theme.muted}>{full && step.key === "topics" ? "Ya tienes tres. Quita uno para cambiar" : step.hint}</Txt>}
      {step.paid && !premium && <Txt color={theme.muted}>{step.paid}</Txt>}
      {step.message && (
        <View style={[styles.mine, { backgroundColor: theme.mine }]} accessible accessibilityLabel={`Alguien pregunta: ${step.message}`}>
          <Txt color={theme.onMine}>{step.message}</Txt>
        </View>
      )}
      {step.key === "topics" ? (
        <View style={styles.topics}>
          {stepOptions(step).map((o) => {
            const on = chosen.includes(o.id);
            return (
              <Pressable key={o.id} accessibilityRole={role} aria-checked={on} aria-disabled={full && !on} accessibilityLabel={`${o.label}. ${o.hint}`} onPress={() => press(o.id)}
                style={({ pressed }) => [styles.topicEdge, big && styles.wide, { borderColor: on ? theme.ring : "transparent" }, full && !on && styles.off, pressed && styles.pressed]}>
                <View style={styles.topic}>
                  <Picture art={TOPIC_ART[o.id]} />
                  <Shade height="75%" />
                  {on && <View style={[styles.tick, { backgroundColor: theme.red }]}><Icon name="check" color={theme.onRed} size={16} /></View>}
                  <Txt variant="heading" accessibilityRole="text" color={OVER.ink} maxFontSizeMultiplier={1.8} style={styles.topicName}>{o.label}</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.options} accessibilityRole={many ? undefined : "radiogroup"}>
          {stepOptions(step).map((o) => {
            const on = chosen.includes(o.id);
            const ink = on ? theme.onMine : theme.ink;
            // Sin Premium se ve, con su precio, pero no se puede elegir.
            const locked = o.plan && !premium ? plan[o.plan] : undefined;
            return (
              <Pressable key={o.id} accessibilityRole={role} aria-checked={on} aria-disabled={Boolean(locked)} disabled={Boolean(locked)} accessibilityLabel={[o.label, o.sample ?? o.hint, locked].filter(Boolean).join(". ")} onPress={() => press(o.id)}
                style={({ pressed }) => [styles.option, { backgroundColor: on ? theme.mine : theme.panel, borderColor: on ? theme.mine : theme.edge }, pressed && styles.pressed]}>
                <View style={styles.words}>
                  <Txt variant="strong" color={locked && !on ? theme.muted : ink}>{o.label}</Txt>
                  {(o.sample ?? o.hint) && <Txt color={on ? theme.onMine : theme.muted} style={styles.sample}>{o.sample ?? o.hint}</Txt>}
                  {locked && <Badge text={locked} on={on} />}
                </View>
                {locked && !on && <Icon name="lock" color={theme.muted} size={20} />}
                {(on || many) && (
                  <View style={[styles.box, many ? styles.square : styles.round, { borderColor: on ? ink : theme.muted }]}>{on && <Icon name="check" color={ink} size={14} />}</View>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  mine: { alignSelf: "flex-end", maxWidth: "88%", borderRadius: 21, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 10 },
  options: { gap: 9 },
  option: { minHeight: 56, borderWidth: 1.5, borderRadius: 17, paddingHorizontal: 18, paddingVertical: 13, flexDirection: "row", alignItems: "center", gap: 12 },
  words: { flex: 1, gap: 3 },
  sample: { fontSize: 17, lineHeight: 24 },
  box: { width: 24, height: 24, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  square: { borderRadius: 7 },
  round: { borderRadius: 12 },
  pressed: { opacity: 0.75 },
  off: { opacity: 0.6 },
  topics: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  topicEdge: { width: "50%", padding: 1, borderWidth: 3, borderRadius: 21 },
  wide: { width: "100%" },
  topic: { minHeight: 96, borderRadius: 17, overflow: "hidden", justifyContent: "flex-end", backgroundColor: OVER.onLabel },
  tick: { position: "absolute", top: 9, right: 9, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  topicName: { paddingHorizontal: 13, paddingTop: 34, paddingBottom: 9 },
});
