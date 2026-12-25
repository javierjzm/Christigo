import * as Notifications from "expo-notifications";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useEffectEvent } from "react";
import { stepByKey } from "./steps";
import { useDaily } from "./use-daily";
import { useRoute } from "./use-route";

/** Abre el día por su versículo. Con el día hecho o el viaje terminado queda releerlo. */
function useOpenVerse() {
  const daily = useDaily();
  const { next, today } = useRoute();
  return (key = daily.step.key) => {
    if (next && !today && !daily.read) return router.push({ pathname: "/sesion", params: { verso: "1" } });
    const step = stepByKey(key);
    if (step) router.push({ pathname: "/historia", params: { dia: step.key } });
  };
}

/** Al tocar un aviso. Vive en las pestañas: cuando existen, la app ya puede navegar. */
export function useOpenNotice() {
  const response = Notifications.useLastNotificationResponse();
  const open = useEffectEvent(useOpenVerse());
  useEffect(() => {
    const data = response?.notification.request.content.data;
    const key = data?.versiculo;
    if (typeof key !== "string" && !data?.oferta) return;
    // Se olvida para no volver a abrirlo la próxima vez.
    Notifications.clearLastNotificationResponse();
    if (typeof key === "string") open(key); else router.push("/premium");
  }, [response]);
}

/** Al tocar el widget, que abre Hoy con "verso". */
export function useOpenWidget() {
  const { verso } = useLocalSearchParams<{ verso?: string }>();
  const open = useEffectEvent(useOpenVerse());
  useEffect(() => {
    if (!verso) return;
    router.setParams({ verso: undefined });
    open();
  }, [verso]);
}
