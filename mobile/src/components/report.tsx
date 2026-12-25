import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useReport } from "@/lib/queries";
import { useTheme } from "@/theme";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { ErrorNote } from "./state";
import { Txt } from "./text";

const REASONS = ["Es ofensiva o dañina", "Dice algo falso", "Presiona o culpa", "Otro motivo"];

/** Aviso sobre un texto de la IA, sin salir de la pantalla. */
export function Report({ content, intro }: { content: string; intro?: string }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const report = useReport();
  if (report.isSuccess) return <Txt variant="small" accessibilityLiveRegion="polite">Aviso enviado. Revisaremos este texto.</Txt>;
  return (
    <View>
      <View style={intro ? styles.line : styles.alone}>
        {intro && <Txt variant="small" style={styles.grow}>{intro}</Txt>}
        <IconButton icon={open ? "close" : "flag"} word={open ? "Cerrar" : "Informar"} label={open ? "Cerrar el aviso" : "Informar de este texto"} color={theme.muted} onPress={() => setOpen(!open)} />
      </View>
      {open && (
        <View style={styles.reasons}>
          <Txt variant="strong">¿Qué ocurre con este texto?</Txt>
          <Txt variant="small">Lo recibiremos para revisarlo, junto con el motivo que elijas.</Txt>
          {REASONS.map((reason) => (
            <Button key={reason} kind="soft" small disabled={report.isPending} onPress={() => report.mutate({ content, reason })}>{reason}</Button>
          ))}
          <ErrorNote error={report.error} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 8 },
  // El icono se alinea con el texto, no el área táctil.
  alone: { marginLeft: -11, alignItems: "flex-start" },
  grow: { flex: 1 },
  reasons: { gap: 10, paddingVertical: 12 },
});
