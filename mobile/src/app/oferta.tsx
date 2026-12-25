import { router } from "expo-router";
import { Plans } from "@/components/plans";
import { say } from "@/components/toast";
import { setOffer } from "@/lib/offer";

/** Al acabar el quiz: el plan, con su precio, y la salida para seguir solo leyendo. */
export default function OfferScreen() {
  const leave = () => { setOffer(false); router.replace("/"); };
  return <Plans onBought={() => { leave(); say("Ya puedes elegir respuestas más largas en la pestaña Tú"); }} onSkip={leave} />;
}
