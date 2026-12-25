import { Alert, Platform } from "react-native";
import { SwitchRow } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { useChatConsent, useMe, useMemoryConsent } from "@/lib/queries";
import { useTalk } from "@/lib/talk";

export default function PermissionsScreen() {
  const profile = useMe().data?.profile;
  const chat = useChatConsent();
  const memory = useMemoryConsent();
  const talk = useTalk();
  if (!profile) return null;
  const withdraw = () => chat.mutate(false, { onSuccess: talk.reset });
  const setChat = (allow: boolean) => {
    if (allow) return chat.mutate(true);
    if (Platform.OS === "web") return withdraw();
    Alert.alert("¿Retirar el permiso?", "Se borrarán tus conversaciones, lo que recuerdo de ti y las lecturas a medida. No se podrán recuperar.", [
      { text: "Cancelar", style: "cancel" }, { text: "Retirar y borrar", style: "destructive", onPress: withdraw },
    ]);
  };
  const setMemory = (allow: boolean) => {
    if (allow || Platform.OS === "web") return memory.mutate(allow);
    Alert.alert("¿Dejar de recordar?", "Se borra todo lo que recuerdo de ti. Tus conversaciones se quedan.", [
      { text: "Cancelar", style: "cancel" }, { text: "Borrar todo", style: "destructive", onPress: () => memory.mutate(false) },
    ]);
  };
  return (
    <StackScreen>
      <SwitchRow title="Conversaciones y «Lecturas para ti»" detail="Lo que escribes, el pasaje y tus respuestas al cuestionario (también las de fe) se envían a un proveedor que no los conserva. La conversación se guarda en tu cuenta." value={profile.chatConsent} disabled={chat.isPending} onChange={setChat} />
      <SwitchRow title="Recordar lo que cuentas" detail={profile.chatConsent ? "Hasta ocho frases cortas, que acompañan a tus preguntas. Las ves y las borras en «Lo que recuerdo de ti». Al apagarlo se borran." : "Necesita el permiso de arriba."} value={profile.memoryConsent} disabled={memory.isPending || !profile.chatConsent} onChange={setMemory} />
      <Block>
        <ErrorNote error={chat.error ?? memory.error} />
        <Txt variant="small">Sin este permiso siguen funcionando tu viaje, la Biblia y las preguntas con respuesta escrita.</Txt>
      </Block>
    </StackScreen>
  );
}
