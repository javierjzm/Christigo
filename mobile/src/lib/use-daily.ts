import { useEffect, useEffectEvent } from "react";
import { dailyOn, dailyOrder, planNotices, planVerses, type Daily } from "./daily";
import { daysBetween } from "./dates";
import { createStore, useStore } from "./local";
import { planOffers, useOffersSince } from "./offer";
import { usePremium } from "./queries";
import { stepByKey } from "./steps";
import { useDay, useNeedsQuiz, useReader } from "./reader";
import { syncReminders } from "./reminders";
import { useIsDone } from "./use-plan-days";
import { useReadToday, useRoute } from "./use-route";
import { showVerses } from "./widget";

const store = createStore<Daily | null>("verso.versiculo", null);
/** Días programados por adelantado. Quien deja de abrir la app deja de recibir avisos. */
const DAYS = 14;
/** El widget no molesta: sigue cambiando un mes. */
const WIDGET_DAYS = 30;

function useDailyState() {
  const { topics } = useReader();
  const { parts } = useRoute();
  const done = useIsDone();
  const day = useDay();
  const saved = useStore(store);
  const known = saved && stepByKey(saved.key) ? saved : null;
  const order = dailyOrder(topics, parts[0].stages[0].steps.map((s) => s.key));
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

/** Mantiene los avisos y el widget al día con lo leído. */
export function useDailyNotices() {
  const { day, known, order, done } = useDailyState();
  const needsQuiz = useNeedsQuiz();
  const read = useReadToday();
  const premium = usePremium();
  const since = useOffersSince();
  const { next, after } = useRoute();
  const plan = needsQuiz ? "" : JSON.stringify({
    notices: planNotices(day, DAYS, read, known, order, done),
    offers: premium ? [] : planOffers(day, DAYS, since, [next?.why, after?.why]),
  });
  const verses = needsQuiz ? "" : JSON.stringify(planVerses(day, WIDGET_DAYS, known, order, done));
  const start = useEffectEvent(() => { if (!known) store.set(dailyOn(day, null, order, done)); });
  useEffect(() => {
    if (!plan) return;
    // El primero se anota al salir, para contar los días desde entonces.
    start();
    void syncReminders(JSON.parse(plan));
  }, [plan]);
  useEffect(() => { if (verses) showVerses(JSON.parse(verses)); }, [verses]);
}
