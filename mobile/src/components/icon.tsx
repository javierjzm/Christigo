import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import type { StyleProp, ViewStyle } from "react-native";

type Name = Extract<ComponentProps<typeof SymbolView>["name"], object>;

const icons = {
  save: { ios: "bookmark", android: "bookmark", web: "bookmark" },
  saved: { ios: "bookmark.fill", android: "bookmark_added", web: "bookmark_added" },
  share: { ios: "square.and.arrow.up", android: "share", web: "share" },
  talk: { ios: "bubble.left", android: "chat_bubble", web: "chat_bubble" },
  bell: { ios: "bell", android: "notifications", web: "notifications" },
  book: { ios: "book", android: "menu_book", web: "menu_book" },
  forward: { ios: "chevron.right", android: "chevron_right", web: "chevron_right" },
  back: { ios: "chevron.left", android: "chevron_left", web: "chevron_left" },
  down: { ios: "chevron.down", android: "expand_more", web: "expand_more" },
  up: { ios: "chevron.up", android: "expand_less", web: "expand_less" },
  external: { ios: "arrow.up.right", android: "open_in_new", web: "open_in_new" },
  check: { ios: "checkmark", android: "check", web: "check" },
  close: { ios: "xmark", android: "close", web: "close" },
  send: { ios: "arrow.up", android: "arrow_upward", web: "arrow_upward" },
  stop: { ios: "stop.fill", android: "stop", web: "stop" },
  alert: { ios: "exclamationmark.circle", android: "error", web: "error" },
  flag: { ios: "flag", android: "flag", web: "flag" },
  trash: { ios: "trash", android: "delete", web: "delete" },
  lock: { ios: "lock", android: "lock", web: "lock" },
  pause: { ios: "pause.fill", android: "pause", web: "pause" },
  play: { ios: "play.fill", android: "play_arrow", web: "play_arrow" },
  voice: { ios: "speaker.wave.2", android: "volume_up", web: "volume_up" },
  mute: { ios: "speaker.slash", android: "volume_off", web: "volume_off" },
  text: { ios: "text.alignleft", android: "notes", web: "notes" },
  story: { ios: "rectangle.portrait.on.rectangle.portrait.angled", android: "amp_stories", web: "amp_stories" },
  compose: { ios: "square.and.pencil", android: "edit_square", web: "edit_square" },
  search: { ios: "magnifyingglass", android: "search", web: "search" },
} satisfies Record<string, Name>;

export type IconName = keyof typeof icons;

/** Icono decorativo: la etiqueta para lectores de pantalla va en el control que lo contiene. */
export function Icon({ name, color, size = 24, style }: { name: IconName; color: string; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <SymbolView
      name={icons[name]} size={size} tintColor={color} style={[{ width: size, height: size }, style]}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    />
  );
}
