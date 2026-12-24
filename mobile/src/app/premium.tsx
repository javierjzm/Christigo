import { router, Stack } from "expo-router";
import { Button } from "@/components/button";
import { Plans } from "@/components/plans";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { say } from "@/components/toast";
import { fullDate } from "@/lib/dates";
import { useCancelSubscription, useMe } from "@/lib/queries";
import { useTheme } from "@/theme";

/** Desde Tú: los planes o, con Premium, cuándo se renueva y cómo cancelarlo. */
export default function PremiumScreen() {
  const theme = useTheme();
  const me = useMe().data;
  const cancel = useCancelSubscription();
  const sub = me?.subscription;
  if (!me?.premium || !sub) {
    return (
      <>
        <Stack.Screen options={{ title: "", headerTransparent: true, headerStyle: { backgroundColor: "transparent" }, headerTintColor: "#ffffff" }} />
        <Plans onBought={() => say("Ya tienes Premium")} />
      </>
    );
  }
  return (
    <StackScreen>
      <Stack.Screen options={{ title: "Premium", headerTransparent: false, headerStyle: { backgroundColor: theme.page }, headerTintColor: theme.ink }} />
      <Block gap={14}>
        <Txt variant="title">{sub.interval === "year" ? "Plan anual" : "Plan mensual"}</Txt>
        <Txt>{sub.cancelled ? `Cancelado. Conservas Premium hasta el ${fullDate(sub.endsAt)} y no se cobrará nada más.` : `Se renueva el ${fullDate(sub.endsAt)}.`}</Txt>
        <Button onPress={() => router.dismissTo("/camino")}>Ir a mi camino</Button>
        <ErrorNote error={cancel.error} />
        <Button kind="soft" busy={cancel.isPending} onPress={() => cancel.mutate(!sub.cancelled)}>{sub.cancelled ? "Reactivar" : "Cancelar suscripción"}</Button>
      </Block>
    </StackScreen>
  );
}
