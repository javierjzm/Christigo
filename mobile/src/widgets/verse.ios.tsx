import { Text, VStack } from "@expo/ui/swift-ui";
import { containerBackground, font, foregroundStyle, frame, layoutPriority, minimumScaleFactor, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

type Props = { text: string; place: string };

// Se dibuja fuera de la app: no puede usar nada de fuera de la función, ni los colores del tema.
const Verse = ({ text, place }: Props, { widgetFamily, colorScheme }: WidgetEnvironment) => {
  "widget";
  const dark = colorScheme === "dark";
  const size = widgetFamily === "systemSmall" ? "footnote" : widgetFamily === "systemLarge" ? "title2" : "body";
  return (
    <VStack
      alignment="leading" spacing={6}
      modifiers={[
        frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: "topLeading" }),
        containerBackground(dark ? "#0e0f12" : "#ffffff", "widget"), widgetURL("christigo://hoy?verso=1"),
      ]}
    >
      <Text modifiers={[font({ textStyle: "footnote", weight: "bold" }), layoutPriority(1), foregroundStyle(dark ? "#ff7257" : "#ca2a10")]}>{place}</Text>
      <Text modifiers={[font({ textStyle: size, weight: "medium" }), foregroundStyle(dark ? "#f4f5f7" : "#0e0f12"), minimumScaleFactor(0.75)]}>{text}</Text>
    </VStack>
  );
};

export default createWidget<Props>("VerseWidget", Verse, { text: "En el día que temo, yo en ti confío.", place: "Salmos 56:3" });
