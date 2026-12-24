import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccount, SignOut } from "@/components/account-actions";
import { PreferencesForm } from "@/components/preferences-form";
import { ReminderForm } from "@/components/reminder-form";
import { PageTitle } from "@/components/ui";
import { TOPICS } from "@/content/topics";
import { aiAvailable } from "@/lib/openrouter";
import { vapidKeys } from "@/lib/reminders";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Cuenta" };

export default async function AccountPage() {
  const { user, profile, premium } = await requireMember();
  return (
    <>
      <PageTitle title="Tu cuenta">{user.name}, {user.email}</PageTitle>
      <div className="grid max-w-3xl gap-6">
        <section className="sheet">
          <h2 className="mb-3">Suscripción</h2>
          <p>{premium ? "Tienes Premium." : "Usas la versión gratuita."} <Link href="/suscripcion">{premium ? "Ver o cancelar" : "Ver Premium"}</Link></p>
        </section>
        <section className="sheet">
          <h2 className="mb-4">Lecturas</h2>
          <PreferencesForm topics={TOPICS.map(({ id, name, hint }) => ({ id, name, hint }))} selected={profile.topics}
            aiConsent={Boolean(profile.aiConsentAt)} aiAvailable={premium && aiAvailable()} from="cuenta" />
        </section>
        <section className="sheet">
          <h2 className="mb-4">Recordatorio</h2>
          <ReminderForm hour={profile.reminderHour} publicKey={vapidKeys().publicKey} />
        </section>
        <section className="sheet grid justify-items-start gap-5">
          <h2>Tus datos</h2>
          <p><a href="/cuenta/exportar" download>Descargar todos mis datos</a> o leer <Link href="/privacidad">cómo los tratamos</Link>.</p>
          <SignOut />
          <DeleteAccount />
        </section>
      </div>
    </>
  );
}
