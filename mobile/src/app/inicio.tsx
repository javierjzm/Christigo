import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Picture, Shade } from "@/components/picture";
import { Quiz } from "@/components/quiz";
import { Txt } from "@/components/text";
import { setOffer } from "@/lib/offer";
import { useSession } from "@/lib/session";
import { MAX_WIDTH, OVER } from "@/theme";

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { signedIn, signOut } = useSession();
  const [asking, setAsking] = useState(false);
  // Al terminar, esta pantalla deja de estar permitida y la entrada lleva a los planes.
  if (asking) return <Quiz onDone={() => setOffer(true)} onBack={() => setAsking(false)} />;
  return (
    <View style={styles.fill}>
      <StatusBar style="light" />
      <Picture art="caminante" />
      <Shade height="72%" strength={0.92} />
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 18 }]}>
        <Txt color={OVER.ink} style={styles.name} maxFontSizeMultiplier={1.15} accessibilityRole="header">Christigo</Txt>
        <Txt color={OVER.ink} style={styles.motto} maxFontSizeMultiplier={1.5}>Tu Biblia como amigo.</Txt>
        <Txt color={OVER.ink} style={styles.line} maxFontSizeMultiplier={1.5}>Pregúntale lo que quieras. Léela como una historia.</Txt>
        <Button onPress={() => setAsking(true)}>Empezar</Button>
        {signedIn
          ? <Button kind="white" onPress={() => void signOut()}>Salir de esta cuenta</Button>
          : <Button kind="white" onPress={() => router.push("/entrar")}>Ya tengo cuenta</Button>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: OVER.black },
  content: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 22, gap: 12, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  name: { fontFamily: "Gabarito_900Black", fontSize: 64, lineHeight: 68, letterSpacing: -2.8 },
  motto: { fontFamily: "Gabarito_700Bold", fontSize: 26, lineHeight: 31, marginTop: -6 },
  line: { fontSize: 18, lineHeight: 25, marginBottom: 12 },
});
