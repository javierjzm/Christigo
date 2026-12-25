import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState } from "react-native";
import { z } from "zod";
import { appStore, hasStore, listen, openManage, readPrices } from "./app-store";
import { setPrices, type Interval } from "./offer";
import { buy, collect, restore, settle, type Bought } from "./purchases";
import { api } from "./server";
import { useSession } from "./session";

const Mode = z.object({ mode: z.enum(["apple", "demo", "off"]) });
/** Cómo se paga aquí. Undefined mientras no se sabe. */
export function useStoreMode() {
  const query = useQuery({ queryKey: ["store"], queryFn: () => api(Mode, "GET", "store") });
  const mode = query.data?.mode;
  return { mode: mode === "apple" && !hasStore() ? "off" as const : mode, error: query.data ? null : query.error, retry: () => void query.refetch() };
}

const Demo = z.object({ token: z.string().optional() });

/** Compra un plan o cambia a él. Sirve con cuenta y sin ella. */
export function useBuy() {
  const { mode } = useStoreMode();
  const { adopt } = useSession();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: async (interval: Interval): Promise<Bought> => {
      if (mode === "apple") return buy(appStore, interval);
      const { token } = await api(Demo, "POST", "subscription/demo", { interval });
      if (token) await adopt(token);
      else await queries.invalidateQueries({ queryKey: ["me"] });
      return "ready";
    },
  });
}
export const useRestore = () => useMutation({ mutationFn: () => restore(appStore) });

/** Abre los ajustes de Apple y, al cerrarlos, mira qué ha cambiado. */
export function useManage() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await openManage();
      await api(z.unknown(), "POST", "subscription/refresh");
    },
    onSettled: () => queries.invalidateQueries({ queryKey: ["me"] }),
  });
}

/** Mantiene al día los precios y recoge las compras que llegan solas: renovaciones, aprobaciones y lo que se quedó a medias. */
export function useStoreSync() {
  const { ready } = useSession();
  useEffect(() => {
    // Antes de leer la sesión, una compra pendiente parecería de alguien sin cuenta.
    if (!ready || !hasStore()) return;
    let stop = () => {};
    let gone = false;
    const look = () => void collect(appStore).catch(() => {});
    listen((purchase) => { if (!purchase.pending) void settle(appStore, purchase).catch(() => {}); })
      .then((remove) => { if (gone) remove(); else stop = remove; }).catch(() => {});
    void readPrices().then((prices) => { if (prices) setPrices(prices); }).catch(() => {});
    look();
    const watch = AppState.addEventListener("change", (state) => { if (state === "active") look(); });
    return () => { gone = true; stop(); watch.remove(); };
  }, [ready]);
}
