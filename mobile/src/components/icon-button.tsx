import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { useTheme } from "@/theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./text";

type Props = Omit<PressableProps, "style" | "children"> & {
  icon: IconName;
  /** Lo que se ve junto al icono. */
  word: string;
  /** Lo que dice el lector de pantalla si la palabra no basta. Empieza por ella. */
  label?: string;
  color?: string;
};

/** Acción secundaria: icono y palabra. Ningún icono va solo. */
export function IconButton({ icon, word, label, color, disabled, ...props }: Props) {
  const theme = useTheme();
  const ink = disabled ? theme.muted : color ?? theme.ink;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label ?? word} accessibilityState={{ disabled: Boolean(disabled) }} disabled={disabled}
      {...props}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: theme.press }]}
    >
      <Icon name={icon} color={ink} size={22} />
      <Txt variant="strong" color={ink} maxFontSizeMultiplier={1.9} style={styles.word}>{word}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, minWidth: 48, borderRadius: 24, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  word: { fontSize: 17, lineHeight: 23, flexShrink: 1 },
});
