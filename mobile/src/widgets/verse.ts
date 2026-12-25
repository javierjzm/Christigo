import type { Widget } from "expo-widgets";

/** El versículo y de dónde es. */
export type VerseProps = { text: string; place: string };
export type VerseWidget = Pick<Widget<VerseProps>, "updateSnapshot" | "updateTimeline">;

/** Cada teléfono tiene el suyo, en verse.ios y verse.android. En la web no hay. */
const none: VerseWidget | null = null;
export default none;
