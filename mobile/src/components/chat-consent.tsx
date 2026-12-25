import { Linking, StyleSheet, View } from "react-native";
import { useChatConsent } from "@/lib/queries";
import { SERVER } from "@/lib/server";
import { useTheme } from "@/theme";
import { Button } from "./button";
import { ErrorNote } from "./state";
import { Txt } from "./text";

/** Antes de la primera respuesta: qué es, qué sale del teléfono y cómo dar marcha atrás. */
export function ChatConsent({ onAllowed, action = "Dar permiso y preguntar" }: { onAllowed?: () => void; action?: string }) {
  const theme = useTheme();
  const consent = useChatConsent();
  return (
    <View style={[styles.card, { backgroundColor: theme.panel }]}>
      <Txt variant="heading">Antes de contestarte</Txt>
      <Txt>Responde una inteligencia artificial, no una persona. Puede equivocarse y no sustituye a un profesional.</Txt>
      <Txt>Lo que escribas, el pasaje y tus respuestas al cuestionario, incluida tu relación con la fe si la has contado, se envían a un proveedor que no los conserva ni los usa para entrenar. No le damos tu nombre ni tu correo.</Txt>
      <Txt>Christigo guarda las conversaciones en tu cuenta para que puedas volver a ellas. Pueden hablar de tus creencias, por eso necesitamos tu permiso. Si lo retiras, se borran, también las lecturas a medida.</Txt>
      <ErrorNote error={consent.error} />
      <Button busy={consent.isPending} onPress={() => consent.mutate(true, { onSuccess: onAllowed })}>{action}</Button>
      <Button kind="text" onPress={() => void Linking.openURL(`${SERVER}/privacidad`)}>Leer la política de privacidad</Button>
    </View>
  );
}

const styles = StyleSheet.create({ card: { borderRadius: 22, padding: 18, gap: 12 } });
