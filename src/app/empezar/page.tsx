import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { PreferencesForm } from "@/components/preferences-form";
import { Logo } from "@/components/ui";
import { TOPICS } from "@/content/topics";
import { getDb } from "@/db";
import { profile } from "@/db/schema";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Elige tus temas" };

export default async function Welcome() {
  const user = await requireUser();
  const [row] = await getDb().select().from(profile).where(eq(profile.userId, user.id));
  if (row) redirect("/hoy");
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Logo href="/" />
      <main className="sheet mt-8">
        <h1>¿Sobre qué te apetece leer?</h1>
        <p className="mt-3 mb-8 text-lg text-muted">Elige los temas que quieras. Es opcional y lo puedes cambiar después.</p>
        <PreferencesForm topics={TOPICS.map(({ id, name, hint }) => ({ id, name, hint }))} from="empezar" />
      </main>
    </div>
  );
}
