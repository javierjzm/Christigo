import { router } from "expo-router";
import { Plans } from "@/components/plans";
import { setOffer } from "@/lib/offer";

/** Al acabar el quiz: el plan, con su precio, y la salida para seguir solo leyendo. */
export default function OfferScreen() {
  const leave = () => { setOffer(false); router.replace("/"); };
  return <Plans onBought={leave} onSkip={leave} />;
}
