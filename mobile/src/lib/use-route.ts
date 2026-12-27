import { useEffect, useEffectEvent, useRef } from "react";
import { topicById } from "@/data/topics";
import { say } from "@/components/toast";
import { createStore, markPart, useReadParts, useStore } from "./local";
import { useMe, usePlanDays, usePremium, useSavePlanDay, useSaveRoute } from "./queries";
import { useDay, useReader } from "./reader";
import { buildJourney, inOrder, missingInAccount, pending, withSame } from "./route";
import { ServerError } from "./server";
import { useSession } from "./session";
import { stepByKey } from "./steps";
import { useIsDone } from "./use-plan-days";

/** Último día en que se terminó una lectura, si era del viaje y cuál. */
const latest = createStore<{ date: string; step: boolean; key?: string } | null>("verso.ultima", null);
/** Etapas pedidas que aún no están en la cuenta. Sin cuenta, todas. */
const waiting = createStore<string[]>("verso.etapas", []);
/** Claves de los primeros pasos desde que se empieza el viaje. */
const begun = createStore<string[]>("verso.inicio", []);

/** Etapas que la persona ha pedido hacer antes, la última primero. */
export function useChosen() {
  const { signedIn } = useSession();
  const saved = useMe().data?.profile?.route ?? [];
  const local = useStore(waiting);
  const chosen = [...new Set([...local, ...(signedIn ? saved : [])])];
  return { chosen, choose: (id: string) => { if (chosen[0] !== id) waiting.set([id, ...chosen.filter((x) => x !== id)]); } };
}

/** El viaje, lo que ya está hecho y lo que toca ahora. */
export function useRoute() {
  const { answers, topics } = useReader();
  const premium = usePremium();
  const { chosen } = useChosen();
  const done = withSame(useIsDone());
  const last = useStore(latest);
  const day = useDay();
  const parts = buildJourney(answers, topics, useStore(begun));
  const all = parts.flatMap((p) => p.stages).flatMap((s) => s.steps);
  const [next, after] = pending(inOrder(parts, chosen, premium ? answers.interest : undefined), done);
  const today = last?.date === day && last.step;
  return {
    parts, done, next,
    /** La que viene detrás de la que toca. */
    after,
    /** Días hechos y días que tiene el viaje. */
    count: all.filter((s) => done(s.key)).length, total: all.length,
    /** Hoy ya se ha hecho una lectura del viaje. */
    today,
    /** La lectura de hoy: la que toca o, si ya está hecha, la última terminada. */
    current: (today && last?.key ? stepByKey(last.key) : undefined) ?? next,
  };
}

/** Fija los primeros pasos en cuanto se empiezan: cambiar las respuestas no borra lo andado. */
export function useKeepStart() {
  const { parts, done } = useRoute();
  const keys = parts[0].stages[0].steps.map((s) => s.key);
  const code = keys.some(done) ? keys.join() : "";
  useEffect(() => { if (code && code !== begun.get().join()) begun.set(code.split(",")); }, [code]);
}

/** Si hoy ya se ha leído algo hasta el final. */
export const useReadToday = () => {
  const day = useDay();
  return useStore(latest)?.date === day;
};

/** Anota una lectura terminada: en el teléfono siempre, y en la cuenta si la hay. */
export function useFinishStep() {
  const { signedIn } = useSession();
  const { topics, source } = useReader();
  const day = useDay();
  const save = useSavePlanDay();
  return (key: string, inRoute = true) => {
    const [id, n] = key.split("/");
    markPart(key);
    if (inRoute || latest.get()?.date !== day) latest.set({ date: day, step: inRoute, key });
    // Un tema solo sale del teléfono si la persona ha dejado guardar sus respuestas en la cuenta.
    if (!signedIn || (topicById(id) && !(source === "account" && topics.includes(id)))) return;
    save.mutate({ plan: id, day: Number(n), done: true }, { onError: () => say("Anotado solo en este teléfono. Comprueba tu conexión.") });
  };
}

/** Lleva a la cuenta lo leído y elegido antes de crearla o sin conexión, para que el viaje siga igual en otro teléfono. */
export function useUploadSteps() {
  const { signedIn } = useSession();
  const { topics, source } = useReader();
  const profile = useMe().data?.profile;
  const parts = useReadParts();
  const stages = useStore(waiting);
  const { data: saved, dataUpdatedAt } = usePlanDays();
  const { mutateAsync } = useSavePlanDay();
  const { mutateAsync: saveRoute } = useSaveRoute();
  const tried = useRef(new Set<string>());
  const busy = useRef(false);
  const allowed = source === "account" ? topics : [];
  const upload = useEffectEvent(async () => {
    if (!signedIn || !saved || busy.current) return;
    busy.current = true;
    for (const step of missingInAccount(parts, saved, allowed)) {
      const key = `${step.plan}/${step.day}`;
      if (tried.current.has(key)) continue;
      try {
        await mutateAsync({ ...step, done: true });
        tried.current.add(key);
      } catch (e) {
        // Si el servidor no lo admite no se insiste; si falla la conexión se deja para la próxima vez.
        if (!(e instanceof ServerError && (e.code === "premium" || e.code === "invalid"))) break;
        tried.current.add(key);
      }
    }
    busy.current = false;
  });
  const consent = allowed.join();
  useEffect(() => { void upload(); }, [signedIn, dataUpdatedAt, consent]);

  const uploadRoute = useEffectEvent(async () => {
    if (!signedIn || !profile || !stages.length) return;
    try {
      await saveRoute([...new Set([...stages, ...profile.route])]);
      // Lo que se haya pedido mientras tanto sube la próxima vez.
      if (waiting.get() === stages) waiting.set([]);
    } catch { /* Sigue en el teléfono y se vuelve a intentar al abrir la app. */ }
  });
  const code = stages.join();
  const ready = Boolean(profile);
  useEffect(() => { void uploadRoute(); }, [signedIn, ready, code, dataUpdatedAt]);
}

/** Anota que hoy se ha leído algo fuera del viaje. */
export const useFinishReading = () => {
  const day = useDay();
  return () => { if (latest.get()?.date !== day) latest.set({ date: day, step: false }); };
};
