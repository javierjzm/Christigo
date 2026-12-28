import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { ChatConsent } from "@/components/chat-consent";
import { Field } from "@/components/field";
import { Help } from "@/components/help";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { Thinking } from "@/components/thinking";
import { useMe, usePrepare } from "@/lib/queries";
import { DAY_OPTIONS } from "@/lib/tailored";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const EXAMPLES = ["Acabo de cambiar de trabajo y me siento fuera de sitio", "Echo de menos a alguien que ya no está", "Quiero historias de gente que volvió a empezar"];

/** Contar qué pasa y recibir unos días de lecturas. Lo que se escribe no se guarda. */
export default function PrepareScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const me = useMe().data;
  const prepare = usePrepare();
  const [text, setText] = useState("");
  const [days, setDays] = useState(5);
  if (!me?.profile) return null;

  const send = () => prepare.mutate({ text: text.trim(), days }, {
    onSuccess: (result) => { if (result.type === "ready") router.replace({ pathname: "/lecturas/[id]", params: { id: result.set.id } }); },
  });
  const short = text.trim().length < 10;
  const content = prepare.data?.type === "help" ? <Help onBack={prepare.reset} />
    : !me.premium ? (
      <>
        <Txt>Las lecturas a medida las elige la IA, que es de Premium.</Txt>
        <Button onPress={() => router.push("/premium")}>Ver Premium</Button>
      </>
    ) : !me.ai ? <Txt>La IA no está disponible ahora. Vuelve a intentarlo más tarde.</Txt>
      : !me.profile.chatConsent ? <ChatConsent action="Dar permiso y seguir" />
        : !me.preparationsLeft && !prepare.isPending ? (
          <>
            <Txt variant="heading">Ya has pedido unas hoy</Txt>
            <Txt>Mañana puedes pedir otras. Las que tienes están en Preguntar y en Viaje.</Txt>
            <Button onPress={() => router.back()}>Volver</Button>
          </>
        ) : prepare.isPending ? (
          <View accessible accessibilityLiveRegion="polite" style={styles.wait}>
            <Txt variant="heading">Eligiendo tus lecturas</Txt>
            <Txt>Suele tardar unos segundos.</Txt>
            <View style={styles.dots}><Thinking /></View>
          </View>
        ) : (
          <>
            <Field label="¿Qué te pasa o qué buscas?" hint="No lo guardamos. No hace falta que des nombres." value={text} onChangeText={setText} multiline maxLength={1000} style={styles.area} />
            {text === "" && (
              <View style={styles.examples}>
                <Txt variant="strong">Por ejemplo</Txt>
                {EXAMPLES.map((e) => (
                  <Pressable key={e} accessibilityRole="button" accessibilityHint="Lo escribe por ti" onPress={() => setText(e)} style={({ pressed }) => [styles.example, { backgroundColor: theme.panel, borderColor: theme.edge }, pressed && styles.pressed]}>
                    <Txt>{e}</Txt>
                  </Pressable>
                ))}
              </View>
            )}
            <View style={styles.examples}>
              <Txt variant="strong">¿Cuántos días?</Txt>
              <View accessibilityRole="radiogroup" accessibilityLabel="Cuántos días" style={styles.days}>
                {DAY_OPTIONS.map((n) => (
                  <Pressable key={n} accessibilityRole="radio" aria-checked={days === n} accessibilityLabel={`${n} días`} onPress={() => setDays(n)}
                    style={[styles.day, { borderColor: days === n ? theme.ink : theme.edge, backgroundColor: days === n ? theme.panel : theme.page }]}>
                    <Txt variant="strong">{`${n} días`}</Txt>
                  </Pressable>
                ))}
              </View>
            </View>
            <ErrorNote error={prepare.error} />
            <Button disabled={short} onPress={send}>Preparar mis lecturas</Button>
            <Txt variant="small">Una IA elige los pasajes y puede equivocarse. A veces salen menos días de los que pides. Puedes pedirlas una vez al día. El texto sale siempre de la Biblia de la app.</Txt>
          </>
        );
  return (
    <KeyboardAwareScrollView style={{ backgroundColor: theme.page }} contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 28 }]} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" bottomOffset={90}>
      {content}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: GUTTER, paddingTop: 10, gap: 20, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  area: { minHeight: 130, textAlignVertical: "top", paddingTop: 14 },
  examples: { gap: 10 },
  example: { minHeight: 56, borderWidth: 1.5, borderRadius: 17, paddingHorizontal: 18, paddingVertical: 13, justifyContent: "center" },
  pressed: { opacity: 0.75 },
  days: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  day: { minHeight: 56, flexGrow: 1, borderWidth: 2, borderRadius: 17, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  wait: { gap: 8 },
  dots: { paddingTop: 10 },
});
