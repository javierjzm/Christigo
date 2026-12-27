import { router } from "expo-router";
import { formatRef } from "@/lib/bible";
import { usePremium } from "@/lib/queries";
import { useTalk } from "@/lib/talk";
import { IconButton } from "./icon-button";

/** Lleva un pasaje a Preguntar. Es de Premium: sin plan lleva candado y abre los planes. */
export function AskButton({ passage }: { passage: string }) {
  const talk = useTalk();
  const premium = usePremium();
  return (
    <IconButton
      icon={premium ? "talk" : "lock"} word="Preguntar" label={premium ? `Preguntar sobre ${formatRef(passage)}` : "Preguntar, con Premium"}
      onPress={() => {
        if (!premium) return router.push("/premium");
        talk.setQuote(passage);
        router.dismissTo("/hablar");
      }}
    />
  );
}
