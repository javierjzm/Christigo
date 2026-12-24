import { useEffect, useEffectEvent, useRef } from "react";
import { topicById } from "@/data/topics";
import { say } from "@/components/toast";
import { createStore, markPart, useReadParts, useStore } from "./local";
import { useMe, usePlanDays, usePremium, useSavePlanDay, useSaveRoute } from "./queries";
import { useDay, useReader } from "./reader";
import { buildRoute, missingInAccount, nextStep, propose } from "./route";
import { ServerError } from "./server";
import { useSession } from "./session";
import { useIsDone } from "./use-plan-days";

/** Último día en que se terminó una lectura, y si era un paso del camino. */
const latest = createStore<{ date: string; step: boolean } | null>("verso.ultima", null);
/** Etapas elegidas que aún no están en la cuenta. Sin cuenta, todas. */
const pending = createStore<string[]>("verso.etapas", []);
/** Paso ya leído al que le falta la conversación. */
const read = createStore<string | null>("verso.leido", null);
export const setRead = read.set;
/** Claves de los primeros pasos desde que se empieza el camino. */
const begun = createStore<string[]>("verso.inicio", []);

/** Etapas añadidas al camino, sin contar los primeros pasos. */
export function useChosen() {
  const { signedIn } = useSession();
  const saved = useMe().data?.profile?.route ?? [];
  const local = useStore(pending);
  const { mutate } = useSaveRoute();
  const chosen = [...new Set([...(signedIn ? saved : []), ...local])];
  return {
    chosen,
    add: (id: string) => { if (!chosen.includes(id)) pending.set([...pending.get(), id]); },
    remove: (id: string) => {
      pending.set(pending.get().filter((x) => x !== id));
      if (signedIn && saved.includes(id)) mutate(saved.filter((x) => x !== id), { onError: () => say("No se ha podido quitar. Comprueba tu conexión.") });
    },
  };
}

/** El camino, lo que ya está hecho, lo que toca ahora y qué se puede elegir después. */
export function useRoute() {
  const { answers, topics } = useReader();
  const { chosen } = useChosen();
  const done = useIsDone();
  const last = useStore(latest);
  const half = useStore(read);
  const day = useDay();
  const stages = buildRoute(answers, topics, chosen, useStore(begun));
  const next = nextStep(stages, done);
  return {
    stages, done, next,
    /** El paso que toca ya está leído y falta hablarlo. */
    halfway: next !== undefined && next.key === half,
    count: stages.flatMap((s) => s.steps).filter((s) => done(s.key)).length,
    /** Ya se ha dado un paso hoy. */
    today: last?.date === day && last.step,
    proposals: propose(answers, topics, chosen, done),
  };
}

/** Fija los primeros pasos en cuanto se empiezan: cambiar las respuestas no borra lo andado. */
export function useKeepStart() {
  const premium = usePremium();
  const { stages, done } = useRoute();
  const keys = stages[0].steps.map((s) => s.key);
  const code = premium && keys.some(done) ? keys.join() : "";
  useEffect(() => { if (code && code !== begun.get().join()) begun.set(code.split(",")); }, [code]);
}

/** Si hoy ya se ha leído algo hasta el final. */
export const useReadToday = () => {
  const day = useDay();
  return useStore(latest)?.date === day;
};

/** Anota un paso terminado: en el teléfono siempre, y en la cuenta si la hay. */
export function useFinishStep() {
  const { signedIn } = useSession();
  const { topics, source } = useReader();
  const day = useDay();
  const save = useSavePlanDay();
  return (key: string, inRoute = true) => {
    const [id, n] = key.split("/");
    markPart(key);
    if (inRoute || latest.get()?.date !== day) latest.set({ date: day, step: inRoute });
    if (read.get() === key) read.set(null);
    // Un tema solo sale del teléfono si la persona ha dejado guardar sus respuestas en la cuenta.
    if (!signedIn || (topicById(id) && !(source === "account" && topics.includes(id)))) return;
    save.mutate({ plan: id, day: Number(n), done: true }, { onError: () => say("Anotado solo en este teléfono. Comprueba tu conexión.") });
  };
}

/** Lleva a la cuenta lo leído y elegido antes de crearla o sin conexión, para que el camino siga igual en otro teléfono. */
export function useUploadSteps() {
  const { signedIn } = useSession();
  const { topics, source } = useReader();
  const profile = useMe().data?.profile;
  const parts = useReadParts();
  const stages = useStore(pending);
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
      await saveRoute([...new Set([...profile.route, ...stages])]);
      pending.set(pending.get().filter((id) => !stages.includes(id)));
    } catch { /* Sigue en el teléfono y se vuelve a intentar al abrir la app. */ }
  });
  const waiting = stages.join();
  const ready = Boolean(profile);
  useEffect(() => { void uploadRoute(); }, [signedIn, ready, waiting, dataUpdatedAt]);
}
export const useFinishReading = () => {
  const day = useDay();
  return () => { if (latest.get()?.date !== day) latest.set({ date: day, step: false }); };
};
