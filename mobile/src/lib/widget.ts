import { isRunningInExpoGo } from "expo";
import { Platform } from "react-native";
import type { VerseWidget } from "@/widgets/verse";
import { formatRef } from "./bible";
import { stepByKey } from "./steps";
import { excerpt } from "./story";

/** El widget no existe en Expo Go ni en la web: allí no se carga, y la app funciona igual. */
function load(): VerseWidget | null {
  if (Platform.OS === "web" || isRunningInExpoGo()) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- se carga solo donde existe
  try { return (require("@/widgets/verse") as { default: VerseWidget | null }).default; } catch { return null; }
}
let widget: VerseWidget | null | undefined;
const getWidget = () => (widget === undefined ? (widget = load()) : widget);
export const hasWidget = () => getWidget() !== null;

/** Lleva al widget los versículos de los próximos días. Android solo admite el de hoy: cambia al abrir la app. */
export function showVerses(verses: { date: string; key: string }[]) {
  const entries = verses.flatMap(({ date, key }) => {
    const step = stepByKey(key);
    const [year, month, day] = date.split("-").map(Number);
    return step ? [{ date: new Date(year, month - 1, day), props: { text: excerpt(step.ref, 240), place: formatRef(step.ref) } }] : [];
  });
  if (!entries.length) return;
  try {
    if (Platform.OS === "android") getWidget()?.updateSnapshot(entries[0].props);
    else getWidget()?.updateTimeline(entries);
  } catch { /* Sin widget, la app sigue. */ }
}
