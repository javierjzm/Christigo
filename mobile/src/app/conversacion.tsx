import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Message } from "@/components/chat";
import { Block, StackScreen } from "@/components/screen";
import { Failure, Loading } from "@/components/state";
import { Txt } from "@/components/text";
import { useConversation } from "@/lib/queries";
import { useReader } from "@/lib/reader";
import { toItem } from "@/lib/talk";

/** Una conversación guardada, solo para leer. Es lo que ve quien ya no tiene Premium. */
export default function ConversationScreen() {
  const found = useConversation(useLocalSearchParams<{ id?: string }>().id ?? "");
  const { answers } = useReader();
  if (!found.data) return found.isError ? <Failure error={found.error} retry={() => void found.refetch()} /> : <Loading />;
  return (
    <StackScreen>
      <View style={styles.thread}>
        {found.data.messages.map((m) => <Message key={m.id} item={toItem(m)} answers={answers} writing={false} />)}
      </View>
      <Block>
        <Txt variant="small">Para seguir preguntando hace falta Premium.</Txt>
        <Button kind="soft" onPress={() => router.push("/premium")}>Ver Premium</Button>
      </Block>
    </StackScreen>
  );
}

const styles = StyleSheet.create({ thread: { paddingTop: 10, paddingBottom: 14, gap: 30 } });
