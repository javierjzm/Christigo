import { router, Stack, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Hero } from "@/components/hero";
import { Icon } from "@/components/icon";
import { Picture, Shade } from "@/components/picture";
import { Txt } from "@/components/text";
import { say } from "@/components/toast";
import { useBigText } from "@/lib/access";
import { formatRef } from "@/lib/bible";
import { profileById, profileDetail, stepsOf, type Profile, type Step } from "@/lib/profiles";
import { useTalk } from "@/lib/talk";
import { usePremium } from "@/lib/queries";
import { useChosen, useRoute } from "@/lib/use-route";
import { GUTTER, MAX_WIDTH, OVER, useTheme } from "@/theme";

export default function ProfileScreen() {
  const profile = profileById(useLocalSearchParams<{ id: string }>().id);
  return (
    <>
      <Stack.Screen options={{ title: "" }} />
      {profile ? <Content profile={profile} /> : <View style={styles.missing}><Txt>Este perfil no existe.</Txt></View>}
    </>
  );
}

/** Un personaje, un libro o un recorrido: de qué va, sus partes y cómo llevarlo al camino. */
function Content({ profile }: { profile: Profile }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const big = useBigText();
  const talk = useTalk();
  const { stages, done, next } = useRoute();
  const premium = usePremium();
  const { add, remove } = useChosen();
  const steps = stepsOf(profile.id);
  const locked = profile.premium && !premium;
  const read = steps.filter((s) => done(s.key)).length;
  const following = steps.find((s) => !done(s.key));
  const at = stages.findIndex((s) => s.id === profile.id);
  const open = (step: Step) => router.push({ pathname: "/historia", params: step.story });
  const cell = (i: number) => big || (steps.length % 2 === 1 && i === steps.length - 1);
  return (
    <ScrollView style={{ backgroundColor: theme.page }} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
      <Hero art={profile.art} title={profile.name} text={profile.about} />
      <View style={styles.column}>
        <View style={styles.actions}>
          <Txt color={theme.muted}>{[profileDetail(profile), premium && at > 0 && `Etapa ${at + 1} de tu camino`, read > 0 && (following ? `Llevas ${read} de ${steps.length}` : "Terminado")].filter(Boolean).join(". ")}</Txt>
          {locked ? (
            <>
              <Txt>Este recorrido es de Premium. Los pasajes también están en la Biblia, que es gratis entera.</Txt>
              <Button onPress={() => router.push("/premium")}>Ver Premium</Button>
            </>
          ) : !premium ? following && (
            <Button onPress={() => open(following)}>{read ? `Seguir con «${following.title}»` : "Empezar a leer"}</Button>
          ) : at > 0 ? following && (
            <Button onPress={() => open(following)}>{read ? `Seguir con «${following.title}»` : "Empezar esta etapa"}</Button>
          ) : following && (next
            ? <Button onPress={() => { add(profile.id); say("Añadido al final de tu camino"); }}>Añadir a mi camino</Button>
            : <Button onPress={() => { add(profile.id); open(following); }}>Empezar esta etapa</Button>)}
          {premium && <Button kind="soft" icon="talk" onPress={() => { talk.begin((following ?? steps[0]).key); router.dismissTo("/hablar"); }}>{`Preguntar sobre ${profile.name}`}</Button>}
          {premium && at > 0 && <Button kind="text" onPress={() => { remove(profile.id); say("Quitado de tu camino. Lo leído sigue contando."); }}>Quitar de mi camino</Button>}
        </View>
        <View style={styles.grid}>
          {steps.map((step, i) => {
            const isDone = done(step.key);
            const now = !locked && step === following;
            const state = locked ? "Parte de Premium" : isDone ? "Leído" : now ? "Sigue por aquí" : undefined;
            return (
              <Pressable key={step.key} disabled={locked} accessibilityRole="button" accessibilityState={{ disabled: locked }}
                accessibilityLabel={[`Parte ${i + 1}, ${step.title}`, formatRef(step.ref), state].filter(Boolean).join(". ")}
                onPress={() => open(step)} style={({ pressed }) => [styles.cell, cell(i) && styles.whole, pressed && styles.pressed]}>
                <View style={[styles.art, { minHeight: cell(i) ? 170 : 220 }]}>
                  <Picture art={step.art} />
                  <Shade height="85%" />
                  {(state !== undefined) && (
                    <View style={[styles.state, { backgroundColor: now ? theme.red : "rgba(0,0,0,0.62)" }]}>
                      {(isDone || locked) && <Icon name={locked ? "lock" : "check"} color={OVER.ink} size={14} />}
                      <Txt variant="strong" color={now ? theme.onRed : OVER.ink} maxFontSizeMultiplier={1.4} style={styles.stateText}>{locked ? "Premium" : isDone ? "Leído" : "Sigue"}</Txt>
                    </View>
                  )}
                  <View style={styles.words}>
                    <Txt variant="strong" color={OVER.ink}>{`${i + 1}. ${step.title}`}</Txt>
                    <Txt variant="small" color={OVER.ink}>{`${formatRef(step.ref)}, ${step.minutes} min`}</Txt>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
  column: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  actions: { padding: GUTTER, gap: 11 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingTop: 6 },
  cell: { width: "50%", padding: 1.5 },
  whole: { width: "100%" },
  pressed: { opacity: 0.8 },
  art: { flexGrow: 1, overflow: "hidden", justifyContent: "flex-end", backgroundColor: OVER.onLabel },
  state: { position: "absolute", top: 10, left: 10, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 3, flexDirection: "row", alignItems: "center", gap: 5 },
  stateText: { fontSize: 14.5, lineHeight: 19 },
  words: { padding: 12, paddingTop: 60, gap: 2 },
});
