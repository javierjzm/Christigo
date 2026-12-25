import type { ReactNode } from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";
import { useBigText } from "@/lib/access";
import { GUTTER, useTheme } from "@/theme";
import { Icon } from "./icon";
import { Txt } from "./text";

type RowProps = { title: string; detail?: string; value?: string; onPress: () => void; external?: boolean; danger?: boolean };

/** Fila que lleva a otra pantalla. */
export function Row({ title, detail, value, onPress, external, danger }: RowProps) {
  const theme = useTheme();
  const big = useBigText();
  return (
    <Pressable
      accessibilityRole={external ? "link" : "button"}
      accessibilityLabel={[title, value, detail].filter(Boolean).join(", ")}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderColor: theme.line }, pressed && { backgroundColor: theme.press }]}
    >
      <View style={styles.grow}>
        <Txt variant="strong" color={danger ? theme.error : undefined}>{title}</Txt>
        {detail && <Txt variant="small">{detail}</Txt>}
        {big && value && <Txt color={theme.muted}>{value}</Txt>}
      </View>
      {!big && value && <Txt color={theme.muted} style={styles.value}>{value}</Txt>}
      <Icon name={external ? "external" : "forward"} color={theme.muted} size={15} />
    </Pressable>
  );
}

type SwitchProps = { title: string; detail?: ReactNode; value: boolean; onChange: (value: boolean) => void; disabled?: boolean };

export function SwitchRow({ title, detail, value, onChange, disabled }: SwitchProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { borderColor: theme.line }]}>
      <View style={styles.grow}>
        <Txt variant="strong" accessible={false}>{title}</Txt>
        {detail && <Txt variant="small">{detail}</Txt>}
      </View>
      <Switch
        accessibilityLabel={title}
        thumbColor="#ffffff"
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: theme.red, false: theme.line }}
        ios_backgroundColor={theme.line}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56, paddingVertical: 12, paddingHorizontal: GUTTER, flexDirection: "row", alignItems: "center", gap: 12,
    borderBottomWidth: 1.5,
  },
  grow: { flex: 1, gap: 2 },
  value: { maxWidth: "45%", textAlign: "right" },
});
