import { NativeTabs } from "expo-router/native-tabs";
import { useOpenNotice } from "@/lib/use-open-notice";
import { useEndNotice } from "@/lib/use-end-notice";
import { fonts, useTheme } from "@/theme";

/** Las mismas cuatro pestañas para todo el mundo. Lo que es de Premium se explica dentro. */
export default function TabsLayout() {
  const theme = useTheme();
  useOpenNotice();
  useEndNotice();
  return (
    <NativeTabs tintColor={theme.mark} labelStyle={{ fontFamily: fonts.bold, fontSize: 13 }}>
      <NativeTabs.Trigger name="hoy">
        <NativeTabs.Trigger.Label>Hoy</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "sun.max", selected: "sun.max.fill" }} md="today" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="viaje">
        <NativeTabs.Trigger.Label>Viaje</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "map", selected: "map.fill" }} md="map" />
      </NativeTabs.Trigger>
      {/* Preguntar coloca su campo de texto encima de la barra, así que mide él mismo los márgenes. */}
      <NativeTabs.Trigger name="hablar" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>Preguntar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "bubble.left", selected: "bubble.left.fill" }} md="chat_bubble" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="biblia">
        <NativeTabs.Trigger.Label>Biblia</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "book", selected: "book.fill" }} md="menu_book" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
