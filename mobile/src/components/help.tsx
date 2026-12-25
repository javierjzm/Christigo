import { useEffect, useRef } from "react";
import { Linking, StyleSheet, View, type TextInstance } from "react-native";
import { focusOn } from "@/lib/access";
import { GUTTER, useTheme } from "@/theme";
import { Button } from "./button";
import { Txt } from "./text";

const call = (number: string) => void Linking.openURL(`tel:${number}`).catch(() => {});

/** A quién llamar. */
function Calls() {
  return (
    <>
      <View style={styles.calls}>
        <Button icon="phone" onPress={() => call("112")}>Llamar al 112, emergencias</Button>
        <Button kind="soft" icon="phone" onPress={() => call("024")}>024, si piensas en el suicidio</Button>
        <Button kind="soft" icon="phone" onPress={() => call("016")}>016, violencia de género</Button>
      </View>
      <Txt>El 024 y el 016 son de España. El 016 no sale en la factura, pero la llamada sí queda en el teléfono: bórrala si alguien puede mirarlo.</Txt>
      <Txt>En Andorra: 112, emergencias; 177, si piensas en el suicidio; 181, si sufres violencia de género. Si el 181 no contesta, llama al 112.</Txt>
      <Txt>En otro país, llama al número de emergencias de allí. Avisa también a alguien de confianza.</Txt>
    </>
  );
}

/** En la conversación, justo debajo de lo que ha escrito la persona y antes que cualquier otra cosa. */
export function HelpCard() {
  const theme = useTheme();
  return (
    <View style={[styles.card, { borderColor: theme.ink }]} accessibilityLiveRegion="polite">
      <Txt variant="heading">Si estás en peligro, llama ahora</Txt>
      <Calls />
    </View>
  );
}

/** Cuando alguien cuenta que está en peligro: primero, a quién llamar. */
export function Help({ onBack }: { onBack: () => void }) {
  const title = useRef<TextInstance>(null);
  useEffect(() => focusOn(title), []);
  return (
    <View style={styles.wrap}>
      <Txt ref={title} variant="title">Lo primero es que estés a salvo</Txt>
      <Txt variant="reading">Lo que cuentas es importante, y una lectura no basta. Habla ahora con alguien que pueda ayudarte.</Txt>
      <Calls />
      <Button kind="text" onPress={onBack}>No es mi caso, volver a escribir</Button>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: 16 }, calls: { gap: 12 }, card: { marginHorizontal: GUTTER, borderWidth: 2, borderRadius: 22, padding: 18, gap: 14 } });
