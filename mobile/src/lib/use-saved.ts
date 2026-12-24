import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Platform } from "react-native";
import { say } from "@/components/toast";
import { useFavorites, useSaveFavorite } from "./queries";
import { useSession } from "./session";

/** Marcador de un pasaje. Sin cuenta lleva a crearla y explica por qué. */
export function useSaved(ref: string) {
  const { signedIn } = useSession();
  const favorites = useFavorites();
  const save = useSaveFavorite();
  const saved = favorites.data?.includes(ref) ?? false;
  const toggle = () => {
    if (!signedIn) return router.push({ pathname: "/entrar", params: { modo: "crear", motivo: "guardar" } });
    if (!favorites.data) return say("No se ha podido guardar. Comprueba tu conexión.");
    if (Platform.OS !== "web") void Haptics.selectionAsync().catch(() => {});
    save.mutate({ ref, saved: !saved }, {
      onSuccess: () => say(saved ? "Quitado de guardados" : "Guardado"),
      onError: () => say("No se ha podido guardar. Vuelve a intentarlo."),
    });
  };
  return { saved, toggle };
}
