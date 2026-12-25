import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { readReminder } from "./reminders";

export const formatTime = (hour: number, minute: number) => `${hour}:${String(minute).padStart(2, "0")}`;

/** Hora del recordatorio, null si está apagado o undefined hasta saberlo. Se relee al volver a la pantalla. */
export function useReminder() {
  const [time, setTime] = useState<string | null>();
  useFocusEffect(useCallback(() => {
    void readReminder().then((r) => setTime(r && formatTime(r.hour, r.minute))).catch(() => {});
  }, []));
  return time;
}
