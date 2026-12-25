import { router } from "expo-router";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { questionById } from "@/data/questions";
import type { Answers } from "@/data/quiz";
import { artOf } from "@/lib/art";
import { formatRef, passageText } from "@/lib/bible";
import { paragraphs } from "@/lib/cards";
import { parseThread, spokenAnswer, spokenLinks, type Link } from "@/lib/thread";
import { useTheme } from "@/theme";
import { Medal } from "./picture";
import { Reply } from "./reply";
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
              <View style={[styles.ring, { borderColor: theme.ring }]}><Medal art={artOf(link.ref)} size={46} /></View>
              {i < links.length - 1 && <View style={[styles.line, { backgroundColor: theme.ring }]} />}
            </View>
            <View style={[styles.words, i < links.length - 1 && styles.between]}>
              <Txt variant="strong" color={theme.mark}>{formatRef(link.ref)}</Txt>
              <Txt>{`«${text}»`}</Txt>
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
    <View style={[styles.part, styles.dispute, { borderColor: theme.line }]}>
      <Txt variant="heading">Dónde no hay acuerdo</Txt>
      <Txt>{text}</Txt>
    </View>
  );
};

/** De qué versículos sale lo que se acaba de decir. */
const Source = ({ links }: { links: Link[] }) => (
  <View style={styles.part}>
    <Txt variant="heading">De dónde sale</Txt>
    <Thread links={links} />
  </View>
);

/** Un párrafo largo cansa: se parte en dos. */
const LONG = 260;
export const Paragraphs = ({ text, after = false }: { text: string; after?: boolean }) => (text.length > LONG ? paragraphs(text) : [text])
  .map((p) => <Txt key={p} variant={after ? "body" : "reading"} selectable style={after && styles.after}>{p}</Txt>);

/** Respuesta de la IA. Lo que contesta va en grande; lo que la apoya, debajo y más pequeño. */
export const Answer = memo(function Answer({ content, writing }: { content: string; writing: boolean }) {
  const blocks = parseThread(content, writing);
  const support = blocks.findIndex((b) => b.type !== "text");
  return (
    <Reply by="Respuesta de la IA" speech={writing ? undefined : spokenAnswer(content)}>
      {blocks.map((block, i) => block.type === "thread" ? <Source key={i} links={block.links} />
        : block.type === "dispute" ? <Dispute key={i} text={block.text} />
          : <Paragraphs key={i} text={block.text} after={support > 0 && i > support} />)}
      {!writing && <Report content={content} intro="La IA puede equivocarse. Los versículos salen de la Biblia de la app." />}
    </Reply>
  );
});

/** Quién firma lo que no ha escrito la IA. */
export const WRITTEN = "Respuesta ya preparada";

/** Respuesta escrita por Christigo, ajustada a cómo ha pedido la persona que le contesten. */
export const Prepared = memo(function Prepared({ id, answers }: { id: string; answers: Answers }) {
  const q = questionById(id);
  if (!q) return null;
  return (
    <Reply by={WRITTEN} speech={[q.summary, spokenLinks(q.links), q.dispute].join("\n")}>
      <Paragraphs text={q.summary} />
      <Source links={q.links} />
      {(answers.dispute || answers.style !== "directo") && <Dispute text={q.dispute} />}
      {answers.style === "preguntas" && <Paragraphs text={q.closing} after />}
    </Reply>
  );
});

const styles = StyleSheet.create({
  link: { flexDirection: "row", gap: 13 },
  pressed: { opacity: 0.6 },
  rail: { width: 56, alignItems: "center" },
  ring: { width: 56, height: 56, borderRadius: 28, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  line: { flex: 1, width: 3 },
  words: { flex: 1, gap: 6, paddingTop: 2 },
  between: { paddingBottom: 28 },
  part: { marginTop: 14, gap: 12 },
  dispute: { borderTopWidth: 1.5, paddingTop: 20, gap: 8 },
  after: { marginTop: 8 },
});
