import { Image } from "expo-image";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { GUTTER } from "@/theme";
import { Listen } from "./listen";
import { Txt } from "./text";

type Props = {
  /** Quién o qué ha escrito lo que sigue. */
  by: string;
  /** Lo que se oye. Sin texto no hay botón, como mientras llega la respuesta. */
  speech?: string;
  children: ReactNode;
};

/** Una respuesta: arriba, quién habla y el botón de escuchar. Así se distingue de lo que ha escrito la persona. */
export function Reply({ by, speech, children }: Props) {
  return (
    <View style={styles.reply}>
      <View style={styles.head}>
        <View accessible accessibilityRole="header" accessibilityLabel={`Christigo. ${by}`} style={styles.who}>
          <Image source={require("../../assets/icon.png")} style={styles.logo} alt="" accessible={false} />
          <View style={styles.name}>
            <Txt variant="strong">Christigo</Txt>
            <Txt variant="small" style={styles.by}>{by}</Txt>
          </View>
        </View>
        {speech && <Listen soft text={speech} what="la respuesta" />}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  reply: { gap: 16, paddingHorizontal: GUTTER },
  // Con letra muy grande, el botón baja a su propia línea.
  head: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, minHeight: 48 },
  who: { flexGrow: 1, flexShrink: 1, flexBasis: 170, flexDirection: "row", alignItems: "center", gap: 11 },
  logo: { width: 42, height: 42, borderRadius: 11 },
  name: { flex: 1 },
  by: { lineHeight: 21 },
});
