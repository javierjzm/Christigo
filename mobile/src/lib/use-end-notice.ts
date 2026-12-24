import { router } from "expo-router";
import { useEffect } from "react";
import { createStore, useStore } from "./local";
import { useEnded } from "./queries";

/** Fecha en que terminó el plan del que ya se ha avisado. */
const told = createStore<string | null>("verso.fin", null);
export const setTold = told.set;

/** Al terminar Premium se explica una vez qué ha cambiado, en lugar de que el camino desaparezca sin más. */
export function useEndNotice() {
  const endsAt = useEnded()?.endsAt;
  const last = useStore(told);
  const show = endsAt !== undefined && endsAt !== last;
  useEffect(() => { if (show) router.push("/fin"); }, [show]);
}
