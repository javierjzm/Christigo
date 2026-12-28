import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { OVER, useTheme } from "@/theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./text";

type Props = Omit<PressableProps, "style" | "children"> & {
  children: string;
  icon?: IconName;
  /** "main" para la acción principal; "strong" para escuchar; "soft" para las demás; "white" sobre un cuadro. */
  kind?: "main" | "strong" | "soft" | "white" | "text" | "danger";
  small?: boolean;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ children, icon, kind = "main", small, busy = false, disabled, style, ...props }: Props) {
  const theme = useTheme();
  const look = {
    main: { background: theme.red, text: theme.onRed },
    strong: { background: theme.ink, text: theme.page },
    soft: { background: theme.panel, text: theme.ink, edge: theme.edge },
    white: { background: OVER.label, text: OVER.onLabel },
    text: { background: "transparent", text: theme.ink },
    danger: { background: theme.panel, text: theme.error, edge: theme.error },
  }[kind];
  const off = Boolean(disabled) && !busy;
  const color = off && kind !== "text" ? theme.muted : look.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || busy), busy }}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.base, small && styles.small, kind === "text" && styles.text,
        "edge" in look && { borderWidth: 1.5, borderColor: off ? theme.line : look.edge },
        { backgroundColor: off && kind !== "text" ? theme.line : look.background },
        pressed && (kind === "main" ? { backgroundColor: theme.redPressed } : styles.pressed), style,
      ]}
      {...props}
    >
      {icon && <Icon name={icon} color={color} size={20} style={busy && styles.hidden} />}
      <Txt variant="strong" color={color} style={[styles.label, small && styles.smallLabel, busy && styles.hidden]}>{children}</Txt>
      {busy && <View style={styles.busy}><ActivityIndicator color={color} /></View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 56, paddingHorizontal: 22, paddingVertical: 10, borderRadius: 28, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 },
  small: { minHeight: 48, paddingHorizontal: 17, paddingVertical: 8, borderRadius: 24 },
  text: { paddingHorizontal: 6, minHeight: 48 },
  label: { flexShrink: 1, textAlign: "center" },
  smallLabel: { fontSize: 17, lineHeight: 23 },
  pressed: { opacity: 0.75 },
  hidden: { opacity: 0 },
  busy: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});
