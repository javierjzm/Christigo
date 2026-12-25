import type { Ref } from "react";
import { StyleSheet, Text, type TextInstance, type TextProps, type TextStyle } from "react-native";
import { useTextSize } from "@/lib/reading-prefs";
import { fonts, useTheme } from "@/theme";

const variants = StyleSheet.create({
  display: { fontFamily: fonts.black, fontSize: 32, lineHeight: 37, letterSpacing: -0.6 },
  title: { fontFamily: fonts.black, fontSize: 27, lineHeight: 32, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.black, fontSize: 22, lineHeight: 27, letterSpacing: -0.3 },
  reading: { fontFamily: fonts.text, fontSize: 22, lineHeight: 32 },
  body: { fontFamily: fonts.text, fontSize: 19, lineHeight: 27 },
  strong: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 26 },
  small: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24 },
});

type Props = TextProps & {
  variant?: keyof typeof variants; color?: string; center?: boolean; ref?: Ref<TextInstance>;
  /** Tamaño fijo, para enseñar una muestra de otro. */
  size?: number;
};

const isTitle = (v: string) => v === "display" || v === "title" || v === "heading";

export function Txt({ variant = "body", color, center, style, size, maxFontSizeMultiplier, ...props }: Props) {
  const theme = useTheme();
  const chosen = useTextSize();
  const type: TextStyle = StyleSheet.flatten([variants[variant], { color: color ?? (variant === "small" ? theme.muted : theme.ink) }, center && styles.center, style]) ?? {};
  // Los títulos ya son grandes: crecen menos para que quepa una palabra larga.
  const large = variant === "display" || variant === "title";
  const times = large ? 1 + ((size ?? chosen) - 1) / 2 : size ?? chosen;
  const limit = maxFontSizeMultiplier ?? (large ? 1.6 : undefined);
  return (
    <Text
      accessibilityRole={isTitle(variant) ? "header" : undefined}
      maxFontSizeMultiplier={limit ? Math.max(1, limit / times) : undefined}
      {...props}
      style={[type, { fontSize: type.fontSize! * times, lineHeight: type.lineHeight! * times }]}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: "center" } });
