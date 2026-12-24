import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { noticeText, type Notice } from "./daily";

const KEY = "verso.recordatorio";
const CHANNEL = "lectura";

/** "show": enseñar el versículo en el aviso, que se ve en la pantalla bloqueada. */
export type Reminder = { hour: number; minute: number; show?: boolean };

export async function readReminder(): Promise<Reminder | null> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Reminder) : null;
}

export function setUpReminders() {
  if (Platform.OS === "web") return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** Devuelve false si el sistema no da permiso. */
export async function enableReminder(reminder: Reminder) {
  if (Platform.OS === "web") return false;
  if (Platform.OS === "android") {
    // Android pide el permiso al crear el primer canal.
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      // eslint-disable-next-line import/namespace -- existe, pero el complemento no sigue la reexportación
      name: "Versículo diario", importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  const allowed = current.granted || (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } })).granted;
  if (!allowed) return false;
  await AsyncStorage.setItem(KEY, JSON.stringify(reminder));
  await syncReminders();
  return true;
}

export async function cancelReminders() {
  await AsyncStorage.removeItem(KEY);
  if (Platform.OS !== "web") await Notifications.cancelAllScheduledNotificationsAsync();
}

let queue: Promise<unknown> = Promise.resolve();
let planned: Notice[] = [];

/** Vuelve a programar los avisos. Sin un plan nuevo, repite el último: solo ha cambiado la hora. */
export function syncReminders(plan = planned) {
  planned = plan;
  const run = async () => {
    if (Platform.OS === "web") return;
    const reminder = await readReminder();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!reminder) return;
    // Con la app abierta, los avisos que quedaron sin tocar ya no hacen falta.
    await Notifications.dismissAllNotificationsAsync();
    for (const notice of plan) {
      const [year, month, day] = notice.date.split("-").map(Number);
      const date = new Date(year, month - 1, day, reminder.hour, reminder.minute);
      if (date <= new Date()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { ...noticeText(notice, reminder.show ?? false), data: { versiculo: notice.key } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
      });
    }
  };
  // De una en una: dos a la vez duplicarían los avisos.
  queue = queue.then(run, run);
  return queue;
}
