import { router } from "expo-router";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { questionById } from "@/data/questions";
import type { Answers } from "@/data/quiz";
import { artOf } from "@/lib/art";
import { formatRef, passageText } from "@/lib/bible";
import { parseThread, spokenAnswer, spokenLinks, type Link } from "@/lib/thread";
import { GUTTER, useTheme } from "@/theme";
import { Listen } from "./listen";
import { Medal } from "./picture";
import { Report } from "./report";
import { Txt } from "./text";

/** La lógica de una respuesta: sus versículos, unidos por un hilo. Cada uno se abre como historia, salvo en un ejemplo. */
export function Thread({ links, still = false }: { links: Link[]; still?: boolean }) {
  const theme = useTheme();
  return (
    <View>
      {links.map((link, i) => {
        const text = passageText(link.ref);
        return (
          <Pressable
            key={`${link.ref}${i}`} disabled={still} accessibilityRole={still ? "text" : "button"} accessibilityLabel={`${formatRef(link.ref)}. ${text} ${link.note}`} accessibilityHint={still ? undefined : "Abre el versículo a pantalla completa"}
            onPress={() => router.push({ pathname: "/historia", params: { pasajes: link.ref } })}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <View style={styles.rail}>
              <View style={[styles.ring, { borderColor: theme.ring }]}><Medal art={artOf(link.ref)} size={58} /></View>
              {i < links.length - 1 && <View style={[styles.line, { backgroundColor: theme.ring }]} />}
            </View>
            <View style={[styles.words, i < links.length - 1 && styles.between]}>
              <Txt variant="strong" color={theme.mark}>{formatRef(link.ref)}</Txt>
              <Txt variant="strong">{`«${text}»`}</Txt>
              {link.note !== "" && <Txt color={theme.muted}>{link.note}</Txt>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const Dispute = ({ text }: { text: string }) => {
  const theme = useTheme();
  return (
    <View style={[styles.dispute, { borderColor: theme.line }]}>
      <Txt variant="heading">Dónde no hay acuerdo</Txt>
      <Txt>{text}</Txt>
    </View>
  );
};

/** Respuesta de la IA. */
export const Answer = memo(function Answer({ content, writing }: { content: string; writing: boolean }) {
  return (
    <View style={styles.answer}>
      {!writing && <Listen text={spokenAnswer(content)} what="la respuesta" style={styles.listen} />}
      {parseThread(content, writing).map((block, i) => block.type === "thread" ? <Thread key={i} links={block.links} />
        : block.type === "dispute" ? <Dispute key={i} text={block.text} />
          : <Txt key={i} variant="reading" selectable>{block.text}</Txt>)}
      {!writing && <Report content={content} intro="Responde una IA y puede equivocarse. Los versículos salen de la Biblia de la app." />}
    </View>
  );
});

/** Respuesta escrita por Christigo, ajustada a cómo ha pedido la persona que le contesten. */
export const Prepared = memo(function Prepared({ id, answers }: { id: string; answers: Answers }) {
  const q = questionById(id);
  if (!q) return null;
  return (
    <View style={styles.answer}>
      <Listen text={[q.summary, spokenLinks(q.links), q.dispute].join("\n")} what="la respuesta" style={styles.listen} />
      <Txt variant="reading">{q.summary}</Txt>
      <Thread links={q.links} />
      {(answers.dispute || answers.style !== "directo") && <Dispute text={q.dispute} />}
      {answers.style === "preguntas" && <Txt variant="reading">{q.closing}</Txt>}
      <Txt variant="small">Respuesta escrita por Christigo, sin IA.</Txt>
    </View>
  );
});

const styles = StyleSheet.create({
  answer: { gap: 18, paddingHorizontal: GUTTER },
  listen: { alignSelf: "flex-start" },
  link: { flexDirection: "row", gap: 14 },
  pressed: { opacity: 0.6 },
  rail: { width: 68, alignItems: "center" },
  ring: { width: 68, height: 68, borderRadius: 34, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  line: { flex: 1, width: 3 },
  words: { flex: 1, gap: 3, paddingTop: 2 },
  between: { paddingBottom: 22 },
  dispute: { borderTopWidth: 2, paddingTop: 14, gap: 4 },
});
