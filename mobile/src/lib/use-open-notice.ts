import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useEffectEvent } from "react";
import { stepByKey } from "./steps";
import { useDaily } from "./use-daily";
import { useRoute } from "./use-route";

/** Al tocar un aviso se abre el día, por su versículo. Vive en las pestañas: cuando existen, la app ya puede navegar. */
export function useOpenNotice() {
  const response = Notifications.useLastNotificationResponse();
  const daily = useDaily();
  const { next, today } = useRoute();
  const open = useEffectEvent((key: string) => {
    if (next && !today && !daily.read) return router.push({ pathname: "/sesion", params: { verso: "1" } });
    // Con el día hecho o el viaje terminado queda releer el versículo.
    const step = stepByKey(key);
    if (step) router.push({ pathname: "/historia", params: { dia: step.key } });
  });
  useEffect(() => {
    const key = response?.notification.request.content.data?.versiculo;
    if (typeof key !== "string") return;
    // Se olvida para no volver a abrirlo la próxima vez.
    Notifications.clearLastNotificationResponse();
    open(key);
  }, [response]);
}
