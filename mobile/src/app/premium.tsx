import { router, Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { Plans } from "@/components/plans";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { say } from "@/components/toast";
import { fullDate } from "@/lib/dates";
import { usePrices } from "@/lib/offer";
import { useCancelSubscription, useMe } from "@/lib/queries";
import { useBuy, useManage } from "@/lib/use-purchase";
import { useTheme } from "@/theme";

/** Desde Tú: los planes o, con Premium, cuándo se renueva y cómo cancelarlo. */
export default function PremiumScreen() {
  const theme = useTheme();
  const me = useMe().data;
  const cancel = useCancelSubscription();
  const manage = useManage();
  const change = useBuy();
  const prices = usePrices();
  const sub = me?.subscription;
  if (!me?.premium || !sub) {
    return (
      <>
        <Stack.Screen options={{ title: "", headerTransparent: true, headerStyle: { backgroundColor: "transparent" }, headerTintColor: "#ffffff" }} />
        <Plans onBought={() => say("Ya tienes Premium")} />
      </>
    );
  }
  const apple = sub.provider === "apple";
  const busy = cancel.isPending || manage.isPending || change.isPending;
  const toYear = async () => {
    if (await change.mutateAsync("year").catch(() => null) === "ready") say("Cambio hecho");
  };
  return (
    <StackScreen>
      <Stack.Screen options={{ title: "Premium", headerTransparent: false, headerStyle: { backgroundColor: theme.page }, headerTintColor: theme.ink }} />
      <Block gap={14}>
        <View style={styles.active}>
          <Icon name="check" color={theme.success} size={18} />
          <Txt variant="strong" color={theme.success}>Premium activo</Txt>
        </View>
        <Txt variant="title">{sub.interval === "year" ? "Plan anual" : "Plan mensual"}</Txt>
        <Txt>{sub.cancelled ? `Cancelado. Conservas Premium hasta el ${fullDate(sub.endsAt)} y no se cobrará nada más.` : sub.next ? `El ${fullDate(sub.endsAt)} pasas al plan ${sub.next === "year" ? "anual" : "mensual"}.` : `Se renueva el ${fullDate(sub.endsAt)}.`}</Txt>
        <Button onPress={() => router.dismissTo("/hoy")}>Ir a Hoy</Button>
        <ErrorNote error={cancel.error ?? manage.error ?? change.error} />
        <Button kind="soft" busy={cancel.isPending || manage.isPending} disabled={busy} onPress={() => (apple ? manage.mutate() : cancel.mutate(!sub.cancelled))}>{sub.cancelled ? "Reactivar" : "Cancelar suscripción"}</Button>
        {apple && <Txt variant="small">Se abren los ajustes de Apple, que es quien cobra.</Txt>}
      </Block>
      {sub.interval === "month" && !sub.next && !sub.cancelled && (
        <Block>
          <Txt variant="heading">Pasar al plan anual</Txt>
          <Txt>{`${prices.year}. ${prices.yearly}`}</Txt>
          {apple && <Txt>Antes de confirmar, Apple te enseña cuándo empieza y qué se cobra.</Txt>}
          <Button kind="soft" busy={change.isPending} disabled={busy} onPress={() => void toYear()}>Cambiar al plan anual</Button>
        </Block>
      )}
    </StackScreen>
  );
}

const styles = StyleSheet.create({ active: { flexDirection: "row", alignItems: "center", gap: 8 } });
