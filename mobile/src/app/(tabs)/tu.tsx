import { router } from "expo-router";
import { Linking, StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Row } from "@/components/row";
import { TabScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { CONTACT } from "@/data/contact";
import { effects } from "@/data/quiz";
import { topicById } from "@/data/topics";
import { ART } from "@/lib/art";
import { useFavorites, useMe, usePremium } from "@/lib/queries";
import { chosenIn, STEPS } from "@/lib/quiz-steps";
import { useReader } from "@/lib/reader";
import { SIZES, useTextSize } from "@/lib/reading-prefs";
import { SERVER } from "@/lib/server";
import { useSession } from "@/lib/session";
import { useReminder } from "@/lib/use-reminder";
import { GUTTER, useTheme } from "@/theme";

const PAINTERS = [...new Set(Object.values(ART).map((a) => a.credit.split(",")[0]))].join(", ");

export default function YouScreen() {
  const { signedIn } = useSession();
  const me = useMe().data;
  const premium = usePremium();
  const { source } = useReader();
  const reminder = useReminder();
  const size = useTextSize();
  const saved = useFavorites().data?.length;
  return (
    <TabScreen title="Tú">
      <View style={styles.sections}>
        {premium ? <Known /> : <Free />}
      </View>
      {signedIn && <Row title="Versículos guardados" value={saved ? String(saved) : undefined} onPress={() => router.push("/guardados")} />}
      <Txt variant="heading" style={styles.group}>Ajustes</Txt>
      <Row title="Letra y voz" value={SIZES.find((s) => s.value === size)?.label} onPress={() => router.push("/lectura")} />
      <Row title="Aviso diario" value={reminder ?? "Apagado"} onPress={() => router.push("/recordatorio")} />
      {!premium && source !== "none" && <Row title="Tus respuestas" onPress={() => router.push("/respuestas")} />}
      {((premium && me?.ai) || me?.profile?.memoryConsent) && <Row title="Lo que recuerdo de ti" value={me?.profile?.memoryConsent ? "Activado" : "Apagado"} onPress={() => router.push("/recuerdos")} />}
      {((premium && me?.ai) || me?.profile?.chatConsent) && <Row title="Permisos de IA" onPress={() => router.push("/permisos")} />}
      <Txt variant="heading" style={styles.group}>Cuenta</Txt>
      {!signedIn && (
        <View style={styles.join}>
          <Txt>Con una cuenta gratis guardas versículos y los tienes en otro teléfono. Para leer no hace falta.</Txt>
          <Button kind="soft" onPress={() => router.push({ pathname: "/entrar", params: { modo: "crear" } })}>Crear cuenta</Button>
          <Button kind="text" onPress={() => router.push("/entrar")}>Ya tengo cuenta</Button>
        </View>
      )}
      {me?.guest && (
        <View style={styles.join}>
          <Txt>Todavía no tienes correo ni contraseña. Con ellos recuperas tus conversaciones y tu viaje si cambias de teléfono.</Txt>
          <Button kind="soft" onPress={() => router.push({ pathname: "/entrar", params: { modo: "crear" } })}>Poner correo y contraseña</Button>
          <Button kind="text" onPress={() => router.push("/entrar")}>Ya tengo cuenta</Button>
        </View>
      )}
      {signedIn && <Row title={me?.guest ? "Tus datos" : "Tu cuenta"} value={me?.name || undefined} onPress={() => router.push("/cuenta")} />}
      {premium && <Row title="Premium" value="Activo" onPress={() => router.push("/premium")} />}
      <Row title="Privacidad" external onPress={() => void Linking.openURL(`${SERVER}/privacidad`)} />
      <Row title="Escribirnos" detail={CONTACT} external onPress={() => void Linking.openURL(`mailto:${CONTACT}`).catch(() => {})} />
      <Txt variant="small" style={styles.credit}>{`Biblia Reina-Valera 1909, de eBible.org, con parte de la ortografía actualizada. No trae los siete libros que añade la Biblia católica. Cuadros de ${PAINTERS}. Todo en dominio público. Tipografía Gabarito, de Naipe Foundry.`}</Txt>
    </TabScreen>
  );
}

/** Lo que hay sin plan y lo que añade. */
function Free() {
  const theme = useTheme();
  return (
    <View style={[styles.known, { backgroundColor: theme.panel }]}>
      <Txt variant="heading">Christigo gratis</Txt>
      <Txt>Tienes la lectura y el versículo de cada día, y los 66 libros de la Biblia Reina-Valera.</Txt>
      <Txt>Premium añade escucharlo todo, la explicación de cada lectura y una IA a la que preguntar.</Txt>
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

const styles = StyleSheet.create({
  sections: { paddingHorizontal: GUTTER, gap: 26, paddingTop: 4, paddingBottom: 14 },
  group: { paddingHorizontal: GUTTER, paddingTop: 28, paddingBottom: 6 },
  join: { paddingHorizontal: GUTTER, gap: 11, paddingBottom: 6 },
  known: { borderRadius: 22, padding: 18, gap: 13 },
  credit: { paddingHorizontal: GUTTER, paddingTop: 18 },
});
