import { Share } from "react-native";
import { formatRef, passageText } from "./bible";

/** Abre el menú del sistema. No añade publicidad ni enlaces: solo el pasaje y su referencia. */
export const sharePassage = (ref: string) =>
  Share.share({ message: `${passageText(ref)}\n\n${formatRef(ref)}, Reina-Valera 1909` }).catch(() => {});
