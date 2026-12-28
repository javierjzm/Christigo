import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { fonts } from "@/theme";

/** La firma de las imágenes que se comparten. Mide lo mismo con cualquier letra: es parte de la imagen. */
export const Brand = ({ color }: { color: string }) => (
  <View style={styles.brand}>
    <Image source={require("../../assets/icon.png")} style={styles.logo} alt="" />
    <View>
      <Text allowFontScaling={false} style={[styles.name, { color }]}>Christigo</Text>
      <Text allowFontScaling={false} style={[styles.motto, { color }]}>Tu Biblia como amigo</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: 11 },
  logo: { width: 44, height: 44, borderRadius: 11, borderWidth: 1.5, borderColor: "#ffffff" },
  name: { fontFamily: fonts.black, fontSize: 18, lineHeight: 22 },
  motto: { fontFamily: fonts.text, fontSize: 15, lineHeight: 19 },
});
