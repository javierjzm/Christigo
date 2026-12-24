import { stripe, syncStripeSubscription } from "@/lib/billing";
import { appUrl } from "@/lib/env";
import { getUser } from "@/lib/session";

/** Vuelta desde Stripe: activa Premium sin esperar al webhook. */
export async function GET(request: Request) {
  const user = await getUser();
  const id = new URL(request.url).searchParams.get("session_id");
  if (user && id && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await stripe().checkout.sessions.retrieve(id);
      if (session.client_reference_id === user.id && session.subscription) {
        await syncStripeSubscription(typeof session.subscription === "string" ? session.subscription : session.subscription.id);
      }
    } catch (error) {
      // El webhook completará la activación.
      console.error("No se pudo leer el pago al volver de Stripe", error);
    }
  }
  return Response.redirect(`${appUrl()}/suscripcion`, 303);
}
