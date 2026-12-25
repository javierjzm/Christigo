import { useState, type Ref } from "react";
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from "react-native";
import { useTextSize } from "@/lib/reading-prefs";
import { fonts, useTheme } from "@/theme";
import { Txt } from "./text";

type Props = TextInputProps & { label: string; hint?: string; ref?: Ref<TextInputInstance> };

export function Field({ label, hint, style, ...props }: Props) {
  const theme = useTheme();
  const fontSize = 19 * useTextSize();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <Txt variant="strong" accessible={false}>{label}</Txt>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={theme.muted}
        selectionColor={theme.ink}
        {...props}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
        style={[styles.input, { color: theme.ink, borderColor: focused ? theme.ink : theme.panel, backgroundColor: theme.panel, fontSize }, style]}
      />
      {hint && <Txt variant="small" accessible={false}>{hint}</Txt>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: { minHeight: 56, borderWidth: 2, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 10, fontFamily: fonts.text },
});
