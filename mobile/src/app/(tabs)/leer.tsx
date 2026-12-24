import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { DailyCard } from "@/components/daily-card";
import { Icon } from "@/components/icon";
import { Medal } from "@/components/picture";
import { Post } from "@/components/post";
import { Ring } from "@/components/ring";
import { TabScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { dailyFeed } from "@/lib/feed";
import { partsDone, PROFILES, type Profile } from "@/lib/profiles";
import { usePremium } from "@/lib/queries";
import { buildRoute } from "@/lib/route";
import { useDay, useReader } from "@/lib/reader";
import { useDaily } from "@/lib/use-daily";
import { useIsDone } from "@/lib/use-plan-days";
import { GUTTER, useTheme } from "@/theme";

export default function ReadScreen() {
  const theme = useTheme();
  const daily = useDaily().step.ref;
  const feed = dailyFeed(useDay(), useReader().topics).filter((p) => p.ref !== daily);
  const premium = usePremium();
  return (
    <TabScreen title="Leer">
      <View style={styles.search}><Button kind="soft" icon="search" style={styles.searchButton} onPress={() => router.push("/buscar")}>Abrir toda la Biblia</Button></View>
      <View style={styles.daily}><DailyCard /></View>
      <Shelf title="Historias" text="Una persona o una escena, por partes." profiles={PROFILES.filter((p) => p.kind === "story")} />
      <Shelf title="Recorridos" text="Siete pasajes que van juntos." profiles={PROFILES.filter((p) => p.kind === "plan")} />
      {!premium && <Waiting />}
      <Txt variant="heading" style={styles.title}>Más para hoy</Txt>
      {feed.map((post) => <Post key={post.ref} post={post} />)}
      <View style={[styles.end, { borderColor: theme.line }]}>
        <Txt variant="heading" center>Ya lo has visto todo por hoy</Txt>
        <Txt variant="small" center>Mañana habrá otros pasajes.</Txt>
      </View>
    </TabScreen>
  );
}

/** Con el camino por contratar: dónde está, sin repetirlo en cada pantalla. */
function Waiting() {
  const theme = useTheme();
  const { answers, topics } = useReader();
  const [first] = buildRoute(answers, topics, []);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Tu camino está listo. Con Premium, paso a paso y con una IA a la que preguntar" onPress={() => router.push("/premium")}
      style={({ pressed }) => [styles.waiting, { backgroundColor: theme.panel }, pressed && styles.pressed]}>
      <Medal art={first.art} size={52} />
      <View style={styles.words}>
        <Txt variant="strong">Tu camino está listo</Txt>
        <Txt variant="small">Con Premium, paso a paso y con una IA a la que preguntar.</Txt>
      </View>
      <Icon name="forward" color={theme.muted} size={18} />
    </Pressable>
  );
}

/** Fila de perfiles. Con Premium se añaden al camino. */
function Shelf({ title, text, profiles }: { title: string; text: string; profiles: Profile[] }) {
  const premium = usePremium();
  const isDone = useIsDone();
  return (
    <View style={styles.shelf}>
      <View style={styles.title}>
        <Txt variant="heading">{title}</Txt>
        <Txt variant="small">{text}</Txt>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rings}>
        {profiles.map((p) => (
          <Ring key={p.id} name={p.name} art={p.art} done={partsDone(p, isDone)} locked={p.premium && !premium} onPress={() => router.push({ pathname: "/perfil/[id]", params: { id: p.id } })} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  waiting: { marginHorizontal: GUTTER, marginBottom: 24, borderRadius: 22, padding: 14, flexDirection: "row", alignItems: "center", gap: 13 },
  words: { flex: 1, gap: 1 },
  pressed: { opacity: 0.75 },
  daily: { paddingHorizontal: GUTTER, paddingBottom: 24 },
  search: { paddingHorizontal: GUTTER, paddingTop: 4, paddingBottom: 20 },
  searchButton: { justifyContent: "flex-start" },
  shelf: { paddingBottom: 18 },
  title: { paddingHorizontal: GUTTER },
  rings: { gap: 11, paddingHorizontal: GUTTER - 2, paddingTop: 11, paddingBottom: 6 },
  end: { borderTopWidth: 2, paddingVertical: 28, paddingHorizontal: 30, gap: 6 },
});
