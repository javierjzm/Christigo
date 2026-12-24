import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { useTheme } from "@/theme";
import { Icon, type IconName } from "./icon";

type Props = Omit<PressableProps, "style" | "children"> & { icon: IconName; label: string; color?: string };

export function IconButton({ icon, label, color, ...props }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...props}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: theme.press }]}
    >
      <Icon name={icon} color={color ?? theme.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
});
