import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { StyleSheet, Text } from "react-native";
import { usePremium } from "@/lib/queries";
import { useEndNotice } from "@/lib/use-end-notice";
import { fonts, useTheme } from "@/theme";

/** Pestañas de la vista previa en el navegador. En el teléfono se usan las del sistema. */
export default function WebTabs() {
  const theme = useTheme();
  const premium = usePremium();
  useEndNotice();
  const tab = (name: string, href: "/camino" | "/hablar" | "/leer" | "/tu", label: string) => (
    <TabTrigger key={name} name={name} href={href} style={styles.tab}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: theme.ink }}>{label}</Text>
    </TabTrigger>
  );
  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList style={[styles.bar, { backgroundColor: theme.page, borderColor: theme.line }]}>
        {premium && tab("camino", "/camino", "Camino")}
        {premium && tab("hablar", "/hablar", "Preguntar")}
        {tab("leer", "/leer", "Leer")}
        {tab("tu", "/tu", "Tú")}
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  slot: { flexShrink: 1, minHeight: 0 },
  bar: { flexDirection: "row", justifyContent: "space-around", borderTopWidth: 1 },
  tab: { flex: 1, height: 56, alignItems: "center", justifyContent: "center" },
});
