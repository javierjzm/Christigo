import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { confirmDemo } from "@/app/actions";
import { Submit } from "@/components/submit";
import { billingMode, PRICES } from "@/lib/billing";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Pago simulado" };

export default async function DemoCheckout({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { premium } = await requireMember();
  const { plan } = await searchParams;
  if (premium || billingMode() !== "demo" || (plan !== "month" && plan !== "year")) redirect("/suscripcion");
  return (
    <section className="sheet mx-auto max-w-xl">
      <h1>Pago simulado</h1>
      <p className="mt-4 text-lg">
        Falta configurar Stripe, así que esta pantalla ocupa su lugar. No se cobra nada.
      </p>
      <p className="my-6 text-2xl font-bold">Premium, {PRICES[plan].label} {plan === "year" ? "al año" : "al mes"}</p>
      <form action={confirmDemo} className="flex flex-wrap gap-3">
        <input type="hidden" name="interval" value={plan} />
        <Submit pending="Activando">Activar Premium de prueba</Submit>
        <Link href="/suscripcion" className="btn btn-plain">Volver</Link>
      </form>
    </section>
  );
}
