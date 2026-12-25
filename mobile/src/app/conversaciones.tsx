import { router } from "expo-router";
import { Alert, Platform, StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Row } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote, Failure, Loading } from "@/components/state";
import { Txt } from "@/components/text";
import { formatRef } from "@/lib/bible";
import { relativeDay } from "@/lib/dates";
import { useConversations, useDeleteConversation, useMe, usePremium } from "@/lib/queries";
import { useTalk } from "@/lib/talk";

export default function ConversationsScreen() {
  const consent = useMe().data?.profile?.chatConsent ?? false;
  const list = useConversations(consent);
  const remove = useDeleteConversation();
  const talk = useTalk();
  const premium = usePremium();
  // Sin Premium se pueden releer, pero no seguir.
  const open = (id: string) => {
    if (!premium) return router.push({ pathname: "/conversacion", params: { id } });
    talk.open(id);
    router.dismissTo("/hablar");
  };
  const confirm = (id: string) => {
    // Puede ser la que está abierta en Hablar: se vacía para no seguir una que ya no existe.
    const erase = () => remove.mutate(id, { onSuccess: () => talk.forget(id) });
    if (Platform.OS === "web") return erase();
    Alert.alert("¿Borrar esta conversación?", "Se borra de tu cuenta y no se puede recuperar.", [
      { text: "Cancelar", style: "cancel" }, { text: "Borrar", style: "destructive", onPress: erase },
    ]);
  };
  if (consent && !list.data) return list.isError ? <Failure error={list.error} retry={() => void list.refetch()} /> : <Loading />;
  return (
    <StackScreen>
      {!list.data?.length ? (
        <Block gap={18}>
          <Txt>{premium ? "Lo que preguntes a la IA se guarda aquí para que puedas volver a ello." : "No tienes conversaciones guardadas."}</Txt>
          {premium && <Button kind="soft" onPress={() => router.dismissTo("/hablar")}>Preguntar algo</Button>}
        </Block>
      ) : list.data.map((c) => (
        <View key={c.id} style={styles.row}>
          <View style={styles.grow}>
            <Row title={c.title} detail={[c.ref && formatRef(c.ref), relativeDay(c.updatedAt)].filter(Boolean).join(", ")} onPress={() => open(c.id)} />
          </View>
          <IconButton icon="trash" word="Borrar" label={`Borrar «${c.title}»`} disabled={remove.isPending} onPress={() => confirm(c.id)} />
        </View>
      ))}
      <Block><ErrorNote error={remove.error} /></Block>
    </StackScreen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", paddingRight: 8 }, grow: { flex: 1 } });
