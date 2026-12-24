import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { profileDetail, type Profile } from "@/lib/profiles";
import { OVER } from "@/theme";
import { Picture } from "./picture";
import { Txt } from "./text";

/** Propuesta de etapa: abre su perfil, donde se ve entera antes de elegirla. */
export function ProfileCard({ profile }: { profile: Profile }) {
  const detail = profileDetail(profile);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${profile.name}. ${profile.about} ${detail}`} onPress={() => router.push({ pathname: "/perfil/[id]", params: { id: profile.id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Picture art={profile.art} />
      <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.62)"]} style={styles.fade} />
      <View style={styles.words}>
        <Txt variant="heading" accessibilityRole="text" color={OVER.ink}>{profile.name}</Txt>
        <Txt color={OVER.ink}>{profile.about}</Txt>
        <Txt variant="strong" color={OVER.ink} style={styles.small}>{detail}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 190, borderRadius: 20, overflow: "hidden", justifyContent: "flex-end", backgroundColor: OVER.onLabel },
  pressed: { opacity: 0.8 },
  fade: { height: 60 },
  words: { backgroundColor: "rgba(0,0,0,0.62)", paddingHorizontal: 16, paddingBottom: 14, gap: 3 },
  small: { fontSize: 15.5, lineHeight: 21 },
});
