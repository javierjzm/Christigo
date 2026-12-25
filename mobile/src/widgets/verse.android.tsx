import { Column, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, height, openURL, paddingAll } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

type Props = { text: string; place: string };

// Se dibuja fuera de la app: no puede usar nada de fuera de la función, ni los colores del tema.
const Verse = ({ text, place }: Props, { colorScheme }: WidgetEnvironment) => {
  "widget";
  const dark = colorScheme === "dark";
  return (
    <Column modifiers={[fillMaxSize(), background(dark ? "#0e0f12" : "#ffffff"), cornerRadius(22), openURL("christigo://hoy?verso=1"), paddingAll(16)]}>
      <Text color={dark ? "#ff7257" : "#ca2a10"} style={{ fontSize: 15, fontWeight: "700" }}>{place}</Text>
      <Spacer modifiers={[height(6)]} />
      <Text color={dark ? "#f4f5f7" : "#0e0f12"} style={{ fontSize: 18, fontWeight: "500" }}>{text}</Text>
    </Column>
  );
};

export default createWidget<Props>("VerseWidget", Verse, { text: "En el día que temo, yo en ti confío.", place: "Salmos 56:3" });
