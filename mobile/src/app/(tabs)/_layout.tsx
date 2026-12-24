import { NativeTabs } from "expo-router/native-tabs";
import { usePremium } from "@/lib/queries";
import { useOpenNotice } from "@/lib/use-open-notice";
import { useEndNotice } from "@/lib/use-end-notice";
import { fonts, useTheme } from "@/theme";

/** Sin Premium quedan Leer y Tú: el camino y las preguntas son del plan. */
export default function TabsLayout() {
  const theme = useTheme();
  const hidden = !usePremium();
  useOpenNotice();
  useEndNotice();
  return (
    <NativeTabs tintColor={theme.mark} labelStyle={{ fontFamily: fonts.bold }}>
      <NativeTabs.Trigger name="camino" hidden={hidden}>
        <NativeTabs.Trigger.Label>Camino</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="point.topleft.down.to.point.bottomright.curvepath" md="route" />
      </NativeTabs.Trigger>
      {/* Hablar coloca su campo de texto encima de la barra, así que mide él mismo los márgenes. */}
      <NativeTabs.Trigger name="hablar" hidden={hidden} disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>Preguntar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "bubble.left", selected: "bubble.left.fill" }} md="chat_bubble" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="leer">
        <NativeTabs.Trigger.Label>Leer</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "rectangle.portrait.on.rectangle.portrait.angled", selected: "rectangle.portrait.on.rectangle.portrait.angled.fill" }} md="amp_stories" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tu">
        <NativeTabs.Trigger.Label>Tú</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
