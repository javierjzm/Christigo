import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { FavoriteButton } from "@/components/favorite-button";
import { PageTitle, Scripture } from "@/components/ui";
import { getDb } from "@/db";
import { favorite } from "@/db/schema";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Guardados" };

export default async function Saved() {
  const { user } = await requireMember();
  const rows = await getDb().select().from(favorite).where(eq(favorite.userId, user.id)).orderBy(desc(favorite.createdAt));
  return (
    <>
      <PageTitle title="Pasajes guardados" />
      {rows.length === 0 && (
        <p className="sheet text-lg">Aún no has guardado ninguno. Usa “Guardar pasaje” en <Link href="/hoy">la lectura de hoy</Link> para tenerlo aquí.</p>
      )}
      <div className="grid gap-6">
        {rows.map((f) => (
          <article key={f.ref} className="sheet grid max-w-3xl justify-items-start gap-5">
            <Scripture passage={f.ref} />
            <FavoriteButton passage={f.ref} saved />
          </article>
        ))}
      </div>
    </>
  );
}
