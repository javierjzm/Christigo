/**
 * Blanco, negro y un rojo. El color lo ponen los cuadros; el rojo marca la acción principal, lo
 * pendiente de leer y el hilo que une los versículos. Los errores van en otro color para que no se
 * confundan con el botón de pagar. La paleta completa está en marca/colores.json.
 */
const light = {
  page: "#ffffff",
  panel: "#f1f2f4",
  ink: "#0e0f12",
  muted: "#5d616b",
  line: "#e4e6ea",
  /** Fondo de la acción principal, y su tono al pulsarla. */
  red: "#d92d12",
  redPressed: "#b3230c",
  /** Hilo y anillos por leer. */
  ring: "#d92d12",
  onRed: "#ffffff",
  /** Rojo para texto: también pasa de 4,5:1 sobre "panel". */
  mark: "#ca2a10",
  /** Errores y borrar. Siempre con texto o icono, nunca solo el color. */
  error: "#7d0f4a",
  /** Algo activo o que ha salido bien. */
  success: "#0a7d61",
  ringDone: "#7c828f",
  mine: "#0e0f12",
  onMine: "#ffffff",
  /** La sala de Preguntar, el rojo de la marca. Encima, siempre blanco entero. */
  room: "#ca2a10",
  roomPressed: "#a8200a",
  onRoom: "#ffffff",
  /** Borde de lo que se rellena o se toca sobre fondo blanco. */
  edge: "#7c828f",
  press: "rgba(14,15,18,0.07)",
};
const dark: typeof light = {
  page: "#0e0f12",
  panel: "#1d1f25",
  ink: "#f4f5f7",
  muted: "#a6abb6",
  line: "#2d3038",
  red: "#d92d12",
  redPressed: "#b3230c",
  ring: "#d92d12",
  onRed: "#ffffff",
  mark: "#ff7257",
  error: "#f58ac0",
  success: "#7fe3c4",
  ringDone: "#6d7380",
  mine: "#f4f5f7",
  onMine: "#0e0f12",
  room: "#9c200c",
  roomPressed: "#7d1808",
  onRoom: "#ffffff",
  edge: "#7a808d",
  press: "rgba(244,245,247,0.1)",
};

/** Con "Aumentar contraste" del sistema. */
const moreLight = { muted: "#3f434c", line: "#858a96", ringDone: "#5d616b", mark: "#a81f08", red: "#b3230c", redPressed: "#8a1b08", ring: "#b3230c", room: "#a81f08", edge: "#5d616b" };
const moreDark = { muted: "#d5d8de", line: "#7a808d", ringDone: "#a6abb6", mark: "#ff9a85", red: "#c5280f", ring: "#ff7257", room: "#7d1808", edge: "#a6abb6" };

export type Theme = typeof light & { scheme: "light" | "dark" };
const themes = {
  light: { ...light, scheme: "light" }, dark: { ...dark, scheme: "dark" },
  moreLight: { ...light, ...moreLight, scheme: "light" }, moreDark: { ...dark, ...moreDark, scheme: "dark" },
} satisfies Record<string, Theme>;
export const themeFor = (dark: boolean, contrast: boolean): Theme => (dark ? (contrast ? themes.moreDark : themes.dark) : contrast ? themes.moreLight : themes.light);

/** Sobre un cuadro los colores no dependen del modo claro u oscuro. */
export const OVER = { ink: "#ffffff", label: "#ffffff", onLabel: "#0e0f12", number: "#d92d12", black: "#000000" } as const;
