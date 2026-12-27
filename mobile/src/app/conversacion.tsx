import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/components/button";
import { groupTurns, Turn } from "@/components/chat";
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
      {groupTurns(found.data.messages.map(toItem)).map((turn) => <Turn key={turn.key} items={turn.items} answers={answers} share />)}
      <Block>
        <Txt variant="small">Para seguir preguntando hace falta Premium.</Txt>
        <Button kind="soft" onPress={() => router.push("/premium")}>Ver Premium</Button>
      </Block>
    </StackScreen>
  );
}
