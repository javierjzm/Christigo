import { router } from "expo-router";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { BOOKS } from "@/data/books";
import { ART } from "@/lib/art";
import { formatRef, parseRef } from "@/lib/bible";
import { excerpt, type Post as PostData } from "@/lib/feed";
import { profileById } from "@/lib/profiles";
import { usePremium } from "@/lib/queries";
import { sharePassage } from "@/lib/share";
import { labelSize } from "@/lib/story";
import { useTalk } from "@/lib/talk";
import { useSaved } from "@/lib/use-saved";
import { GUTTER, OVER, useTheme } from "@/theme";
import { Button } from "./button";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Label } from "./label";
import { Medal, Picture } from "./picture";
import { Txt } from "./text";

/** Publicación del muro: un pasaje sobre un cuadro. Al tocarlo se lee entero como historia. */
export const Post = memo(function Post({ post }: { post: PostData }) {
  const talk = useTalk();
  const premium = usePremium();
  const { saved, toggle } = useSaved(post.ref);
  const r = parseRef(post.ref)!;
  const { number, text } = excerpt(post.ref);
  const name = formatRef(post.ref);
  const theme = useTheme();
  const profile = post.story.serie ? profileById(post.story.serie) : undefined;
  return (
    <View style={styles.post}>
      <Pressable accessibilityRole="button" accessibilityLabel={profile ? `Ver ${profile.name}` : `Abrir ${BOOKS[r.book]}`} style={({ pressed }) => [styles.head, pressed && styles.pressed]}
        onPress={() => (profile ? router.push({ pathname: "/perfil/[id]", params: { id: profile.id } }) : router.push({ pathname: "/libro/[book]", params: { book: r.book } }))}>
        <Medal art={post.art} size={40} />
        <View style={styles.grow}>
          <Txt variant="strong" style={styles.book}>{profile?.name ?? BOOKS[r.book]}</Txt>
          <Txt variant="small">{profile ? name : r.book === "PSA" ? `Salmo ${r.chapter}` : `Capítulo ${r.chapter}`}</Txt>
        </View>
        <Icon name="forward" color={theme.muted} size={15} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${text}`} accessibilityHint="Lee el pasaje como historia"
        onPress={() => router.push({ pathname: "/historia", params: post.story })} style={styles.frame}>
        <Picture art={post.art} />
        <View pointerEvents="none" style={styles.label}><Label text={text} number={number} size={labelSize(text.length)} maxScale={1.25} /></View>
      </Pressable>
      <View style={styles.actions}>
        {premium && <Button small kind="soft" icon="talk" accessibilityLabel={`Preguntar sobre ${name}`} onPress={() => { talk.setQuote(post.ref); router.navigate("/hablar"); }}>Preguntar</Button>}
        <View style={styles.grow} />
        <IconButton icon={saved ? "saved" : "save"} label={saved ? `Quitar ${name} de guardados` : `Guardar ${name}`} onPress={toggle} />
        <IconButton icon="share" label={`Compartir ${name}`} onPress={() => void sharePassage(post.ref)} />
      </View>
      <View style={styles.words}>
        <Txt>{post.note}</Txt>
        <Txt variant="small">{`Cuadro: ${ART[post.art].credit}`}</Txt>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  post: { paddingBottom: 26 },
  head: { flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: GUTTER, paddingVertical: 9 },
  pressed: { opacity: 0.65 },
  book: { fontFamily: "Gabarito_900Black", lineHeight: 21 },
  grow: { flex: 1 },
  frame: { width: "100%", aspectRatio: 4 / 5, overflow: "hidden", backgroundColor: OVER.onLabel },
  label: { position: "absolute", left: 14, right: 14, bottom: 18 },
  actions: { flexDirection: "row", alignItems: "center", paddingLeft: GUTTER, paddingRight: 8, paddingVertical: 7 },
  words: { paddingHorizontal: GUTTER, gap: 4 },
});
