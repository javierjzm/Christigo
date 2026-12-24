import { router } from "expo-router";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Picture, Shade } from "@/components/picture";
import { Row } from "@/components/row";
import { TabScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { effects } from "@/data/quiz";
import { topicById } from "@/data/topics";
import { artOf } from "@/lib/art";
import { formatRef } from "@/lib/bible";
import { useFavorites, useMe, usePremium } from "@/lib/queries";
import { chosenIn, STEPS } from "@/lib/quiz-steps";
import { useReader } from "@/lib/reader";
import { SERVER } from "@/lib/server";
import { useSession } from "@/lib/session";
import { useReminder } from "@/lib/use-reminder";
import { GUTTER, OVER, useTheme } from "@/theme";

export default function YouScreen() {
  const { signedIn } = useSession();
  const me = useMe().data;
  const premium = usePremium();
  const { source } = useReader();
  const reminder = useReminder();
  return (
    <TabScreen title="Tú">
      <View style={styles.sections}>
        {premium ? <Known /> : <Free />}
        {signedIn && <Saved />}
      </View>
      {(premium || me?.profile?.chatConsent) && <Row title="Conversaciones" onPress={() => router.push("/conversaciones")} />}
      <Txt variant="heading" style={styles.group}>Ajustes</Txt>
      <Row title="Versículo diario" value={reminder ?? "No"} onPress={() => router.push("/recordatorio")} />
      {!premium && source !== "none" && <Row title="Tus respuestas" onPress={() => router.push("/respuestas")} />}
      <Row title="Lectura y voz" onPress={() => router.push("/lectura")} />
      {((premium && me?.ai) || me?.profile?.chatConsent) && <Row title="Permisos de IA" onPress={() => router.push("/permisos")} />}
      <Txt variant="heading" style={styles.group}>Cuenta</Txt>
      {!signedIn && (
        <View style={styles.join}>
          <Txt>Con una cuenta gratis guardas versículos y los tienes en otro teléfono. Para leer no hace falta.</Txt>
          <Button kind="soft" onPress={() => router.push({ pathname: "/entrar", params: { modo: "crear" } })}>Crear cuenta</Button>
          <Button kind="text" onPress={() => router.push("/entrar")}>Ya tengo cuenta</Button>
        </View>
      )}
      {signedIn && <Row title="Tu cuenta" value={me?.name || undefined} onPress={() => router.push("/cuenta")} />}
      {premium && <Row title="Premium" value="Activo" onPress={() => router.push("/premium")} />}
      <Row title="Privacidad" external onPress={() => void Linking.openURL(`${SERVER}/privacidad`)} />
      <Txt variant="small" style={styles.credit}>Biblia Reina-Valera 1909, de eBible.org, y pintura clásica: todo en dominio público. Tipografía Gabarito, de Naipe Foundry.</Txt>
    </TabScreen>
  );
}

/** Lo que hay sin plan y lo que añade. */
function Free() {
  const theme = useTheme();
  return (
    <View style={[styles.known, { backgroundColor: theme.panel }]}>
      <Txt variant="heading">Christigo gratis</Txt>
      <Txt>Lees la Biblia entera, las historias y los pasajes de hoy.</Txt>
      <Txt>Premium añade tu camino a medida y una IA a la que preguntar.</Txt>
      <Button kind="soft" style={{ backgroundColor: theme.page }} onPress={() => router.push("/premium")}>Ver Premium</Button>
    </View>
  );
}

/** Lo que adapta las respuestas, a la vista. El detalle y los cambios están en "Tus respuestas". */
function Known() {
  const theme = useTheme();
  const { answers, topics, source } = useReader();
  const changes = effects(answers);
  const missing = STEPS.filter((s) => chosenIn({ answers, topics }, s.key).length === 0).length;
  const names = topics.map((t) => topicById(t)?.name.toLowerCase()).filter(Boolean).join(", ");
  return (
    <View style={[styles.known, { backgroundColor: theme.panel }]}>
      <Txt variant="heading">Cómo te respondo</Txt>
      {source === "none" ? <Txt>{`Igual que a todo el mundo. Con ${STEPS.length} preguntas, unos tres minutos, me adapto a ti.`}</Txt> : (
        <>
          {names !== "" && <Txt>{`Te propongo lecturas de ${names}.`}</Txt>}
          {changes.slice(0, 4).map((c) => <Txt key={c}>{c}</Txt>)}
          {source === "today" && <Txt variant="small">Solo para hoy. No está guardado en tu cuenta.</Txt>}
        </>
      )}
      {source !== "none" && <Button kind="soft" style={{ backgroundColor: theme.page }} onPress={() => router.push("/respuestas")}>{changes.length > 4 ? "Ver todo y cambiar" : "Ver y cambiar"}</Button>}
      {missing > 4 && <Button kind={source === "none" ? "main" : "text"} onPress={() => router.push("/cambiar")}>{source === "none" ? "Empezar" : `Completar, faltan ${missing}`}</Button>}
    </View>
  );
}

function Saved() {
  const favorites = useFavorites().data ?? [];
  return (
    <View style={styles.section}>
      <Txt variant="heading">Guardado</Txt>
      {favorites.length === 0 ? <Txt variant="small">Guarda un versículo desde Leer y aparecerá aquí.</Txt> : (
        <>
          <View style={styles.grid}>
            {favorites.slice(0, 9).map((ref) => (
              <Pressable key={ref} accessibilityRole="button" accessibilityLabel={`Leer ${formatRef(ref)}`} onPress={() => router.push({ pathname: "/historia", params: { pasajes: ref } })}
                style={({ pressed }) => [styles.cell, pressed && styles.pressed]}>
                <View style={styles.art}>
                  <Picture art={artOf(ref)} />
                  <Shade height="70%" />
                  <Txt variant="strong" color={OVER.ink} maxFontSizeMultiplier={1.3} style={styles.cellText}>{formatRef(ref)}</Txt>
                </View>
              </Pressable>
            ))}
          </View>
          <Button kind="text" onPress={() => router.push("/guardados")}>{favorites.length > 9 ? `Ver los ${favorites.length}` : "Ver como lista"}</Button>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { paddingHorizontal: GUTTER, gap: 26, paddingTop: 4, paddingBottom: 14 },
  section: { gap: 11 },
  group: { paddingHorizontal: GUTTER, paddingTop: 28, paddingBottom: 6 },
  join: { paddingHorizontal: GUTTER, gap: 11, paddingBottom: 6 },
  known: { borderRadius: 22, padding: 18, gap: 13 },
  grid: { flexDirection: "row", flexWrap: "wrap", margin: -1.5 },
  cell: { width: "33.333%", aspectRatio: 1, padding: 1.5 },
  art: { flex: 1, overflow: "hidden", justifyContent: "flex-end", backgroundColor: OVER.onLabel },
  cellText: { fontSize: 14.5, lineHeight: 17, padding: 8 },
  pressed: { opacity: 0.7 },
  credit: { paddingHorizontal: GUTTER, paddingTop: 18 },
});
