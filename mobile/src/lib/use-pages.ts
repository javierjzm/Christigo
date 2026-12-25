import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MAX_WIDTH } from "@/theme";
import { useScale } from "./access";
import { parseRef } from "./bible";
import { buildStory, pageCapacity, type Page, type StoryParams } from "./story";

/** Una lectura en páginas que caben en este teléfono con su tamaño de letra. */
export function usePages(params: StoryParams) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return buildStory(params, pageCapacity(Math.min(width, MAX_WIDTH), height - insets.top - insets.bottom, useScale()));
}

/** La página que contiene el principio de un pasaje: al girar el teléfono o cambiar la letra, las páginas son otras. */
export function pageAt(pages: Page[], ref: string) {
  const wanted = parseRef(ref);
  return pages.findIndex((page) => {
    const r = parseRef(page.ref)!;
    return wanted !== null && r.book === wanted.book && r.chapter === wanted.chapter && r.from <= wanted.from && wanted.from <= r.to;
  });
}
