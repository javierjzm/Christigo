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

export const persistOptions = {
  persister: createAsyncStoragePersister({ storage: AsyncStorage, key: "verso.cache" }),
  maxAge: 7 * 24 * 60 * 60 * 1000,
  buster: "4",
  dehydrateOptions: {
    // Las conversaciones son lo más íntimo y no se copian al teléfono.
    shouldDehydrateQuery: (query: Query) => query.state.status === "success" && query.queryKey[0] !== "conversations",
  },
};

export function followAppState() {
  if (Platform.OS === "web") return () => {};
  const subscription = AppState.addEventListener("change", (state) => focusManager.setFocused(state === "active"));
  return () => subscription.remove();
}
