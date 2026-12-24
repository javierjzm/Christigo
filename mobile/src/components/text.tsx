import type { Ref } from "react";
import { StyleSheet, Text, type TextInstance, type TextProps } from "react-native";
import { fonts, useTheme } from "@/theme";

const variants = StyleSheet.create({
  display: { fontFamily: fonts.black, fontSize: 33, lineHeight: 37, letterSpacing: -0.7 },
  title: { fontFamily: fonts.black, fontSize: 25, lineHeight: 28, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.black, fontSize: 21, lineHeight: 25, letterSpacing: -0.3 },
  reading: { fontFamily: fonts.text, fontSize: 19, lineHeight: 27 },
  body: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  small: { fontFamily: fonts.text, fontSize: 15, lineHeight: 21 },
});

type Props = TextProps & { variant?: keyof typeof variants; color?: string; center?: boolean; ref?: Ref<TextInstance> };

const isTitle = (v: string) => v === "display" || v === "title" || v === "heading";

export function Txt({ variant = "body", color, center, style, ...props }: Props) {
  const theme = useTheme();
  return (
    <Text
      accessibilityRole={isTitle(variant) ? "header" : undefined}
      // Los títulos ya son grandes: crecen menos para que quepa una palabra larga.
      maxFontSizeMultiplier={variant === "display" ? 1.5 : variant === "title" ? 1.8 : undefined}
      {...props}
      style={[variants[variant], { color: color ?? (variant === "small" ? theme.muted : theme.ink) }, center && styles.center, style]}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: "center" } });
