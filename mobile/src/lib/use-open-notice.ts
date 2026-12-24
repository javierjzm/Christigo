import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";
import { stepByKey } from "./profiles";

/** Al tocar un aviso se abre su versículo. Vive en las pestañas: cuando existen, la app ya puede navegar. */
export function useOpenNotice() {
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const key = response?.notification.request.content.data?.versiculo;
    if (typeof key !== "string") return;
    // Se olvida para no volver a abrirlo la próxima vez.
    Notifications.clearLastNotificationResponse();
    const step = stepByKey(key);
    if (step) router.push({ pathname: "/historia", params: step.story });
  }, [response]);
}
