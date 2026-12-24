import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { hasAnswers, type Answers } from "@/data/quiz";
import { isoDate } from "./dates";
import { createStore, useStore } from "./local";
import { useMe, useSavePreferences } from "./queries";
import { useSession } from "./session";

/** Lo contestado en el quiz. Con keep a false solo vale para el día en que se contestó. */
type Local = { answers: Answers; topics: string[]; keep: boolean; date: string };
const quiz = createStore<Local | null>("verso.cuestionario", null);
// El cuestionario corto de las primeras versiones guardaba otros datos.
void AsyncStorage.removeItem("verso.quiz").catch(() => {});

/** Fecha del teléfono. Cambia al volver a la app en otro día. */
export const useDay = () => useSyncExternalStore((change) => {
  const timer = setInterval(change, 60_000);
  const watch = AppState.addEventListener("change", change);
  return () => { clearInterval(timer); watch.remove(); };
}, () => isoDate(), () => isoDate());

export type Reader = {
  answers: Answers;
  topics: string[];
  /** Dónde están las respuestas: en la cuenta, en el teléfono, solo para hoy o en ningún sitio. */
  source: "account" | "phone" | "today" | "none";
};

const some = (answers: Answers, topics: string[]) => topics.length > 0 || hasAnswers(answers);

export function useReader(): Reader {
  const { signedIn } = useSession();
  const profile = useMe().data?.profile;
  const local = useStore(quiz);
  const day = useDay();
  const topics = local?.topics ?? [];
  if (local && !local.keep && local.date === day && some(local.answers, topics)) return { answers: local.answers, topics, source: "today" };
  if (signedIn && profile) {
    const answers = profile.answers ?? {};
    return { answers, topics: profile.topics, source: some(answers, profile.topics) ? "account" : "none" };
  }
  return local?.keep ? { answers: local.answers, topics, source: "phone" } : { answers: {}, topics: [], source: "none" };
}

/** Lo contestado "solo para hoy" se borra de verdad al abrir la app otro día. Queda anotado que el quiz ya se hizo. */
export function useForgetYesterday() {
  const local = useStore(quiz);
  const day = useDay();
  const old = local !== null && !local.keep && local.date !== day && some(local.answers, local.topics);
  useEffect(() => { if (old) quiz.set({ answers: {}, topics: [], keep: false, date: day }); }, [old, day]);
}

/** El quiz sale una vez: al abrir la app sin cuenta o con una cuenta nueva que no lo ha pasado. */
export function useNeedsQuiz() {
  const { signedIn } = useSession();
  const profile = useMe().data?.profile;
  const local = useStore(quiz);
  return !local && !(signedIn && profile);
}
export const useHasLocalQuiz = () => useStore(quiz) !== null;

/** Guarda lo contestado donde la persona haya dicho. */
export function useFinishQuiz() {
  const { signedIn } = useSession();
  const me = useMe().data;
  const save = useSavePreferences();
  return async (answers: Answers, topics: string[], keep: boolean) => {
    if (signedIn) {
      await save.mutateAsync({ topics: keep ? topics : [], answers: keep ? answers : {}, topicsConsent: keep, aiConsent: me?.profile?.aiConsent ?? false });
    }
    quiz.set({ answers, topics, keep, date: isoDate() });
  };
}

/** Borra las respuestas del teléfono y de la cuenta. No vuelve a sacar el quiz. */
export const useForgetAnswers = () => {
  const finish = useFinishQuiz();
  return useMutation({ mutationFn: () => finish({}, [], false) });
};

/** Da de alta el perfil de una cuenta nueva con lo contestado antes de crearla. */
export function useCreateProfile() {
  const save = useSavePreferences();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const local = quiz.get();
      const keep = local?.keep ?? false;
      await save.mutateAsync({ topics: keep ? local?.topics ?? [] : [], answers: keep ? local?.answers : {}, topicsConsent: keep, aiConsent: false });
      await queries.refetchQueries({ queryKey: ["me"] });
    },
  });
}
