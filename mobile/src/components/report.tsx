import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useReport } from "@/lib/queries";
import { useTheme } from "@/theme";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { ErrorNote } from "./state";
import { Txt } from "./text";

const REASONS = ["Es ofensivo o dañino", "Dice algo falso", "Presiona o culpa", "Otro motivo"];

/** Aviso sobre un texto de la IA, sin salir de la pantalla. */
export function Report({ content, intro }: { content: string; intro?: string }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const report = useReport();
  if (report.isSuccess) return <Txt variant="small" accessibilityLiveRegion="polite">Aviso enviado. Revisaremos este texto.</Txt>;
  return (
    <View>
      {intro && <Txt variant="small">{intro}</Txt>}
      <View style={styles.alone}>
        <IconButton icon={open ? "close" : "flag"} word={open ? "Cerrar" : "Avisar de un error"} label={open ? "Cerrar el aviso" : "Avisar de un error en este texto"} color={theme.muted} onPress={() => setOpen(!open)} />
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
  // El icono se alinea con el texto, no el área táctil.
  alone: { marginLeft: -11, alignItems: "flex-start" },
  reasons: { gap: 10, paddingVertical: 12 },
});
