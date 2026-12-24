import { router, type Href } from "expo-router";
import { useEffect } from "react";
import { useOffer } from "@/lib/offer";
import { usePremium } from "@/lib/queries";
import { useNeedsQuiz } from "@/lib/reader";
import { useSession } from "@/lib/session";
import { useTalk } from "@/lib/talk";

/** Entrada: al abrir la app, al entrar y al salir, lleva a la pantalla que toca. */
export default function Entry() {
  const needsQuiz = useNeedsQuiz();
  const premium = usePremium();
  const offer = useOffer();
  const { expired } = useSession();
  // Con una pregunta a medias se vuelve a ella, no al principio.
  const waiting = useTalk().blocked !== null;
  if (expired !== null) return <Go to="/entrar?motivo=caducada" />;
  return <Go to={needsQuiz ? "/inicio" : premium ? waiting ? "/hablar" : "/camino" : offer ? "/oferta" : "/leer"} />;
}

/**
 * Como Redirect, que aquí no sirve: depende del foco, y no se entera cuando esta pantalla queda
 * a la vista porque se han retirado las protegidas. La espera deja que existan las recién permitidas.
 */
function Go({ to }: { to: Href }) {
  useEffect(() => {
    const timer = setTimeout(() => router.replace(to), 0);
    return () => clearTimeout(timer);
  }, [to]);
  return null;
}
