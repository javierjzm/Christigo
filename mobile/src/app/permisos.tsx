import { Alert, Platform } from "react-native";
import { SwitchRow } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { useChatConsent, useMe } from "@/lib/queries";
import { useTalk } from "@/lib/talk";

export default function PermissionsScreen() {
  const profile = useMe().data?.profile;
  const chat = useChatConsent();
  const talk = useTalk();
  if (!profile) return null;
  const withdraw = () => chat.mutate(false, { onSuccess: talk.reset });
  const setChat = (allow: boolean) => {
    if (allow) return chat.mutate(true);
    if (Platform.OS === "web") return withdraw();
    Alert.alert("¿Retirar el permiso?", "Se borrarán todas tus conversaciones y no se podrán recuperar.", [
      { text: "Cancelar", style: "cancel" }, { text: "Retirar y borrar", style: "destructive", onPress: withdraw },
    ]);
  };
  return (
    <StackScreen>
      <SwitchRow title="Conversaciones" detail="Lo que escribes, el pasaje y tus respuestas al cuestionario (también las de fe) se envían a un proveedor que no los conserva. La conversación se guarda en tu cuenta." value={profile.chatConsent} disabled={chat.isPending} onChange={setChat} />
      <Block>
        <ErrorNote error={chat.error} />
        <Txt variant="small">Sin este permiso siguen funcionando tu camino, las historias, la Biblia y las preguntas con respuesta escrita.</Txt>
      </Block>
    </StackScreen>
  );
}
