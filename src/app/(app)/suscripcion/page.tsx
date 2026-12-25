import type { Metadata } from "next";
import { cancelSubscription, resumeSubscription, startCheckout } from "@/app/actions";
import { Submit } from "@/components/submit";
import { PageTitle } from "@/components/ui";
import { billingMode, FREE_EXTRAS_PER_DAY, PREMIUM_EXTRAS_PER_DAY, PRICES, YEARLY_SAVING_CENTS } from "@/lib/billing";
import { shortDate } from "@/lib/dates";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Suscripción" };

export default async function SubscriptionPage() {
  const { subscription: sub, premium } = await requireMember();

  if (sub && premium) {
    const per = sub.interval === "year" ? "al año" : "al mes";
    return (
      <>
        <PageTitle title="Tu suscripción" />
        <section className="sheet max-w-2xl">
          {sub.provider === "apple" ? (
            <>
              <h2>Premium, contratado en la App Store</h2>
              <p className="mt-3 text-lg">
                {sub.cancelAtPeriodEnd ? "Cancelado. Lo mantienes" : "Se renueva solo. Está pagado"} hasta el {shortDate(sub.currentPeriodEnd)}. Se cambia o se cancela en tu iPhone, en Ajustes, tu nombre, Suscripciones.
              </p>
            </>
          ) : sub.cancelAtPeriodEnd ? (
            <>
              <h2>Suscripción cancelada</h2>
              <p className="mt-3 mb-6 text-lg">No habrá más cobros. Mantienes Premium hasta el {shortDate(sub.currentPeriodEnd)}.</p>
              <form action={resumeSubscription}><Submit plain pending="Reactivando">Reactivar suscripción</Submit></form>
            </>
          ) : (
            <>
              <h2>Premium, {PRICES[sub.interval].label} {per}</h2>
              <p className="mt-3 mb-6 text-lg">
                {sub.provider === "demo" ? "Suscripción simulada, sin cobros reales." : `Se renueva el ${shortDate(sub.currentPeriodEnd)}.`}
              </p>
              <form action={cancelSubscription}><Submit plain pending="Cancelando">Cancelar suscripción</Submit></form>
            </>
          )}
        </section>
      </>
    );
  }

  const saving = new Intl.NumberFormat("es", { style: "currency", currency: "EUR" }).format(YEARLY_SAVING_CENTS / 100);
  return (
    <>
      <PageTitle title="Christigo Premium">
        Puedes seguir usando Christigo gratis todo el tiempo que quieras.
      </PageTitle>
      {sub && !["active", "trialing", "canceled"].includes(sub.status) && (
        <p role="alert" className="sheet mb-6 max-w-2xl font-bold">El último pago no se ha completado, así que Premium está en pausa.</p>
      )}
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="sheet">
          <table className="w-full text-left text-lg">
            <thead><tr className="border-b border-line"><th className="py-2"><span className="sr-only">Incluye</span></th><th className="py-2">Gratis</th><th className="py-2">Premium</th></tr></thead>
            <tbody className="divide-y divide-line [&_td]:py-3 [&_th]:py-3 [&_th]:pr-3 [&_th]:font-normal">
              <tr><th scope="row">Lectura diaria</th><td>Sí</td><td>Sí</td></tr>
              <tr><th scope="row">Biblia completa</th><td>Sí</td><td>Sí</td></tr>
              <tr><th scope="row">Racha con pausas</th><td>Sí</td><td>Sí</td></tr>
              <tr><th scope="row">Planes de siete días</th><td>2</td><td>5</td></tr>
              <tr><th scope="row">Pasajes extra al día</th><td>{FREE_EXTRAS_PER_DAY}</td><td>{PREMIUM_EXTRAS_PER_DAY}</td></tr>
            </tbody>
          </table>
        </section>
        <form action={startCheckout} className="sheet grid content-start gap-3">
          <fieldset className="grid gap-3">
            <legend className="mb-3 font-bold">Forma de pago</legend>
            <label className="choice">
              <input type="radio" name="interval" value="month" required />
              <span><span className="block font-bold">Mensual, {PRICES.month.label}</span>Se renueva cada mes.</span>
            </label>
            <label className="choice">
              <input type="radio" name="interval" value="year" />
              <span><span className="block font-bold">Anual, {PRICES.year.label}</span>Un pago al año. {saving} menos que doce meses sueltos.</span>
            </label>
          </fieldset>
          {billingMode() === "off"
            ? <p className="font-bold">Premium todavía no está a la venta.</p>
            : <Submit pending="Abriendo el pago">Ir al pago</Submit>}
          <p className="text-muted">Se renueva hasta que la canceles, con un botón en esta misma página.</p>
          {billingMode() === "demo" && <p className="font-bold">Modo de prueba: no se cobra ni se pide tarjeta.</p>}
        </form>
      </div>
    </>
  );
}
