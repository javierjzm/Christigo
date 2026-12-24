import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "verso.sesion";
// La versión web solo se usa para desarrollar: el navegador no tiene llavero.
const web = Platform.OS === "web";

export const readToken = async () => (web ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY));
export async function writeToken(value: string | null) {
  if (web) return value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY);
  return value ? SecureStore.setItemAsync(KEY, value) : SecureStore.deleteItemAsync(KEY);
}
