import { useEffect, useEffectEvent } from "react";
import { dailyOn, dailyOrder, planNotices, type Daily } from "./daily";
import { daysBetween } from "./dates";
import { createStore, useStore } from "./local";
import { stepByKey } from "./profiles";
import { useDay, useNeedsQuiz, useReader } from "./reader";
import { syncReminders } from "./reminders";
import { buildRoute } from "./route";
import { useIsDone } from "./use-plan-days";
import { useReadToday } from "./use-route";

const store = createStore<Daily | null>("verso.versiculo", null);
/** Días programados por adelantado. Quien deja de abrir la app deja de recibir avisos. */
const DAYS = 14;

function useDailyState() {
  const { answers, topics } = useReader();
  const done = useIsDone();
  const day = useDay();
  const saved = useStore(store);
  const known = saved && stepByKey(saved.key) ? saved : null;
  const order = dailyOrder(topics, buildRoute(answers, topics, [])[0].steps.map((s) => s.key));
  return { day, known, order, done };
}

/** El versículo de hoy, si ya se ha leído y desde cuándo espera. */
export function useDaily() {
  const { day, known, order, done } = useDailyState();
  const daily = dailyOn(day, known, order, done);
  return {
    step: stepByKey(daily.key)!,
    read: daily.read !== null,
    since: daily.since,
    turn: Math.max(0, daysBetween(daily.since, day)),
    finish: () => store.set({ ...daily, read: day }),
  };
}

/** Mantiene los avisos al día con lo leído. */
export function useDailyNotices() {
  const { day, known, order, done } = useDailyState();
  const needsQuiz = useNeedsQuiz();
  const read = useReadToday();
  const plan = needsQuiz ? "" : JSON.stringify(planNotices(day, DAYS, read, known, order, done));
  const start = useEffectEvent(() => { if (!known) store.set(dailyOn(day, null, order, done)); });
  useEffect(() => {
    if (!plan) return;
    // El primero se anota al salir, para contar los días desde entonces.
    start();
    void syncReminders(JSON.parse(plan));
  }, [plan]);
}
