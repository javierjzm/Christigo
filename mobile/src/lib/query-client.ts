import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { focusManager, QueryClient, type Query } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";
import { ServerError } from "./server";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 7 * 24 * 60 * 60 * 1000,
      // Un rechazo del servidor no cambia por insistir; un fallo de red, a veces sí.
      retry: (failures, error) => failures < 2 && !(error instanceof ServerError && error.code !== "offline" && error.code !== "server"),
    },
  },
});

const INTIMATE = ["conversations", "memories", "prepared"];

export const persistOptions = {
  persister: createAsyncStoragePersister({ storage: AsyncStorage, key: "verso.cache" }),
  maxAge: 7 * 24 * 60 * 60 * 1000,
  buster: "5",
  dehydrateOptions: {
    // Las conversaciones y lo que sale de ellas son lo más íntimo: no se copian al teléfono.
    shouldDehydrateQuery: (query: Query) => query.state.status === "success" && !INTIMATE.includes(String(query.queryKey[0])),
  },
};

export function followAppState() {
  if (Platform.OS === "web") return () => {};
  const subscription = AppState.addEventListener("change", (state) => focusManager.setFocused(state === "active"));
  return () => subscription.remove();
}
