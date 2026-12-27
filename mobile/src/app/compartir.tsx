import { Image } from "expo-image";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import { Platform, StyleSheet, Text, useWindowDimensions, View, type ViewInstance } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";
import { Button } from "@/components/button";
import { SwitchRow } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import { say } from "@/components/toast";
import { formatRef, passageText } from "@/lib/bible";
import { sharePassage } from "@/lib/share";
import { currentCard, type ShareCard } from "@/lib/share-card";
import { excerpt } from "@/lib/story";
import { fonts, GUTTER } from "@/theme";

/** La imagen, a la vista antes de enviarla. Una pregunta escrita por la persona no sale si no la añade: puede ser íntima. */
export default function ShareScreen() {
  const [card] = useState(currentCard);
  const [asked, setAsked] = useState(!card?.mine);
  const [busy, setBusy] = useState(false);
  const picture = useRef<ViewInstance>(null);
  if (!card) {
    return (
      <StackScreen>
        <Block>
          <Txt>Elige antes una respuesta en Preguntar.</Txt>
          <Button onPress={() => router.dismissTo("/hablar")}>Ir a Preguntar</Button>
        </Block>
      </StackScreen>
    );
  }
  const send = async () => {
    // El navegador no comparte archivos en todas partes: ahí va el pasaje escrito.
    if (Platform.OS === "web") return void sharePassage(card.ref);
    setBusy(true);
    try {
      const uri = await captureRef(picture, { format: "png", result: "tmpfile" });
      await Sharing.shareAsync(uri, { mimeType: "image/png", UTI: "public.png", dialogTitle: "Compartir" });
      releaseCapture(uri);
    } catch {
      say("No se ha podido preparar la imagen. Prueba otra vez.");
    }
    setBusy(false);
  };
  return (
    <StackScreen>
      <View style={styles.preview}><View ref={picture} collapsable={false}><Poster card={card} asked={asked} /></View></View>
      <SwitchRow title={card.mine ? "Poner mi pregunta" : "Poner la pregunta"} detail={card.mine ? "Quien reciba la imagen la verá." : undefined} value={asked} onChange={setAsked} />
      <Block><Button icon="share" busy={busy} onPress={() => void send()}>Compartir imagen</Button></Block>
    </StackScreen>
  );
}

/** Mide lo mismo en todos los teléfonos y con cualquier letra: es una imagen, no una pantalla. */
function Poster({ card, asked }: { card: ShareCard; asked: boolean }) {
  const width = Math.min(useWindowDimensions().width - GUTTER * 2, 360);
  const say = asked ? card.say : undefined;
  const verse = passageText(card.ref).length > 260 ? excerpt(card.ref, 240) : passageText(card.ref);
  const label = [asked && card.question, say, verse, formatRef(card.ref), "Christigo. Tu Biblia como amigo"].filter(Boolean).join(". ");
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Imagen: ${label}`} style={[styles.poster, { width, minHeight: width * 1.25 }]}>
      {asked && <Text allowFontScaling={false} style={[styles.question, card.question.length > 90 && styles.long]}>{card.question.length > 220 ? `${card.question.slice(0, 217).replace(/\s+\S*$/, "")}…` : card.question}</Text>}
      {say && <Text allowFontScaling={false} style={styles.say}>{say}</Text>}
      <View style={styles.verse}>
        <Text allowFontScaling={false} style={[styles.text, !asked && verse.length < 160 && styles.large]}>{`«${verse}»`}</Text>
        <Text allowFontScaling={false} style={styles.ref}>{`${formatRef(card.ref)}, Reina-Valera 1909`}</Text>
      </View>
      <View style={styles.brand}>
        <Image source={require("../../assets/icon.png")} style={styles.logo} alt="" />
        <View>
          <Text allowFontScaling={false} style={styles.name}>Christigo</Text>
          <Text allowFontScaling={false} style={styles.motto}>Tu Biblia como amigo</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { alignItems: "center", paddingVertical: 12 },
  // Los colores no cambian de noche: la imagen la ve otra persona.
  poster: { backgroundColor: "#ca2a10", padding: 22, gap: 16 },
  question: { fontFamily: fonts.black, fontSize: 30, lineHeight: 34, letterSpacing: -0.5, color: "#ffffff" },
  long: { fontSize: 22, lineHeight: 27 },
  say: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24, color: "#ffffff" },
  verse: { flexGrow: 1, justifyContent: "center", backgroundColor: "#ffffff", borderRadius: 20, padding: 18, gap: 10 },
  text: { fontFamily: fonts.text, fontSize: 18, lineHeight: 26, color: "#0e0f12" },
  large: { fontSize: 25, lineHeight: 34 },
  ref: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: "#ca2a10" },
  brand: { flexDirection: "row", alignItems: "center", gap: 11 },
  logo: { width: 44, height: 44, borderRadius: 11, borderWidth: 1.5, borderColor: "#ffffff" },
  name: { fontFamily: fonts.black, fontSize: 18, lineHeight: 22, color: "#ffffff" },
  motto: { fontFamily: fonts.text, fontSize: 15, lineHeight: 19, color: "#ffffff" },
});
