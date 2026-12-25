import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useTextSize } from "@/lib/reading-prefs";
import { fonts, OVER } from "@/theme";

export type LabelProps = { text: string; number?: number; size: number; maxScale?: number };

/**
 * Texto sobre un cuadro, cada línea en su rótulo blanco. El sistema dice dónde corta cada línea y
 * luego se dibuja una caja por línea.
 */
export function Label({ text, number, size, maxScale = 1.6 }: LabelProps) {
  const { fontScale } = useWindowDimensions();
  const fontSize = size * Math.min(fontScale * useTextSize(), maxScale);
  const lineHeight = Math.round(fontSize * 1.36);
  const pad = Math.round(fontSize * 0.42);
  const prefix = number ? `${number}  ` : "";
  const [width, setWidth] = useState(0);
  const key = `${prefix}${text}|${fontSize}|${width}`;
  const [measured, setMeasured] = useState<{ key: string; lines: string[] }>({ key: "", lines: [] });
  const type = { fontFamily: fonts.bold, fontSize, lineHeight, includeFontPadding: false };
  return (
    <View accessible accessibilityLabel={number ? `Versículo ${number}. ${text}` : text} onLayout={(e) => setWidth(Math.floor(e.nativeEvent.layout.width))}>
      {width > 0 && (
        <Text key={key} allowFontScaling={false} style={[type, styles.probe, { width: width - pad * 2 - 2 }]}
          onTextLayout={(e) => setMeasured({ key, lines: e.nativeEvent.lines.map((l) => l.text) })}>{prefix + text}</Text>
      )}
      {(measured.key === key ? measured.lines : []).map((line, i) => (
        <View key={i} style={[styles.line, { paddingHorizontal: pad, borderRadius: Math.round(fontSize * 0.3), paddingVertical: Math.round(fontSize * 0.05) }]}>
          <Text allowFontScaling={false} numberOfLines={1} ellipsizeMode="clip" style={[type, styles.ink]}>
            {i === 0 && prefix !== "" && <Text style={styles.number}>{prefix}</Text>}
            {(i === 0 ? line.slice(prefix.length) : line).trimEnd()}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  probe: { position: "absolute", left: 0, bottom: 0, opacity: 0 },
  // Las cajas se tocan, como en una historia.
  line: { alignSelf: "flex-start", backgroundColor: OVER.label, marginTop: -1, maxWidth: "100%" },
  ink: { color: OVER.onLabel },
  number: { color: OVER.number },
});
