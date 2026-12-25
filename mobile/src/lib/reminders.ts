import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { noticeText, type Notice } from "./daily";
import { offerText, type OfferNotice } from "./offer";

const KEY = "verso.recordatorio";
/** Canales de Android: cada uno se apaga por separado en los ajustes del teléfono. */
const CHANNELS = { lectura: "Versículo diario", ofertas: "Ofertas de Premium" };
/** Las ofertas salen por la tarde. */
const OFFER_HOUR = 18;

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

/** Pide permiso para enseñar avisos. Devuelve false si el sistema no lo da. */
export async function allowNotices(channel: keyof typeof CHANNELS) {
  if (Platform.OS === "web") return false;
  if (Platform.OS === "android") {
    // Android pide el permiso al crear el primer canal.
    await Notifications.setNotificationChannelAsync(channel, {
      // eslint-disable-next-line import/namespace -- existe, pero el complemento no sigue la reexportación
      name: CHANNELS[channel], importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  return current.granted || (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } })).granted;
}

/** Devuelve false si el sistema no da permiso. */
export async function enableReminder(reminder: Reminder) {
  if (!(await allowNotices("lectura"))) return false;
  await AsyncStorage.setItem(KEY, JSON.stringify(reminder));
  await syncReminders();
  return true;
}

/** Apaga el versículo diario. Las ofertas, si se aceptaron, siguen. */
export async function disableReminder() {
  await AsyncStorage.removeItem(KEY);
  await syncReminders();
}

/** Al salir de la cuenta no queda ningún aviso. */
export async function cancelReminders() {
  await AsyncStorage.removeItem(KEY);
  await syncReminders({ notices: [], offers: [] });
}

let queue: Promise<unknown> = Promise.resolve();
type Plan = { notices: Notice[]; offers: OfferNotice[] };
let planned: Plan = { notices: [], offers: [] };

async function schedule(day: string, at: { hour: number; minute: number }, channelId: keyof typeof CHANNELS, content: Notifications.NotificationContentInput) {
  const [year, month, date] = day.split("-").map(Number);
  const when = new Date(year, month - 1, date, at.hour, at.minute);
  if (when <= new Date()) return;
  await Notifications.scheduleNotificationAsync({ content, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId } });
}

/** Vuelve a programar los avisos. Sin un plan nuevo, repite el último: solo ha cambiado la hora. */
export function syncReminders(plan = planned) {
  planned = plan;
  const run = async () => {
    if (Platform.OS === "web") return;
    const reminder = await readReminder();
    await Notifications.cancelAllScheduledNotificationsAsync();
    // Con la app abierta, los avisos que quedaron sin tocar ya no hacen falta.
    if (reminder || plan.offers.length) await Notifications.dismissAllNotificationsAsync();
    const show = reminder?.show ?? false;
    if (reminder) for (const n of plan.notices) await schedule(n.date, reminder, "lectura", { ...noticeText(n, show), data: { versiculo: n.key } });
    for (const o of plan.offers) await schedule(o.date, { hour: OFFER_HOUR, minute: 0 }, "ofertas", { ...offerText(o.about, show), data: { oferta: true } });
  };
  // De una en una: dos a la vez duplicarían los avisos.
  queue = queue.then(run, run);
  return queue;
}
