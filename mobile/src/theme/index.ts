import { useColorScheme } from "react-native";
import { useMoreContrast } from "@/lib/access";
import { themeFor, type Theme } from "./colors";

export * from "./colors";

export function useTheme(): Theme {
  return themeFor(useColorScheme() === "dark", useMoreContrast());
}

export const fonts = { text: "Gabarito_500Medium", bold: "Gabarito_700Bold", black: "Gabarito_900Black" } as const;

/** Margen lateral de todas las pantallas. */
export const GUTTER = 18;
/** En tabletas el contenido no se estira. */
export const MAX_WIDTH = 620;
