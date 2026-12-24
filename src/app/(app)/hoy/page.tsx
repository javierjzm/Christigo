import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { markRead, readAnother } from "@/app/actions";
import { FavoriteButton } from "@/components/favorite-button";
import { Submit } from "@/components/submit";
import { Scripture } from "@/components/ui";
import { TOPICS } from "@/content/topics";
import { getDb } from "@/db";
import { favorite } from "@/db/schema";
import { chapterHref } from "@/lib/bible";
import { PREMIUM_EXTRAS_PER_DAY } from "@/lib/billing";
import { localDate, longDate } from "@/lib/dates";
import { extrasLimit, getDaily, getExtras, getReadDates, type Reading } from "@/lib/readings";
import { requireMember } from "@/lib/session";
import { computeStreak } from "@/lib/streak";

export const metadata: Metadata = { title: "Hoy" };

export default async function Today() {
  const { profile } = await requireMember();
  const date = longDate(localDate(profile.timeZone));
  return (
    <>
      <h1 className="mb-6">{date[0].toUpperCase() + date.slice(1)}</h1>
      <Suspense fallback={<div className="spread place-content-center"><p role="status">Preparando tu lectura</p></div>}>
        <Readings />
      </Suspense>
    </>
  );
}

function Note({ reading }: { reading: Reading }) {
  return (
    <>
      <p className="text-lg">{reading.reflection}</p>
      <p className="font-text text-2xl font-bold">{reading.question}</p>
      {reading.source === "ai" && <p className="text-muted">Nota escrita con IA. Puede contener errores.</p>}
    </>
  );
}

async function Readings() {
  const { user, profile, premium } = await requireMember();
  const daily = await getDaily(profile, premium);
  const [dates, extras, favorites] = await Promise.all([
    getReadDates(user.id),
    getExtras(user.id, daily.date),
    getDb().select({ ref: favorite.ref }).from(favorite).where(eq(favorite.userId, user.id)),
  ]);
  const { count } = computeStreak(dates, daily.date);
  const saved = new Set(favorites.map((f) => f.ref));
  const limit = extrasLimit(premium);
  const left = Math.max(0, limit - extras.length);

  return (
    <>
      <article className="spread">
        <Scripture passage={daily.ref} initial />
        <div className={`relative flex flex-col gap-5 ${count > 0 ? "[&>p:first-of-type]:min-h-20 [&>p:first-of-type]:pr-24" : ""}`}>
          {count > 0 && (
            <div className={`ribbon absolute top-0 right-6 lg:right-12 ${daily.readAt ? "ribbon-new" : ""}`}>
              <span className="block text-2xl">{count}</span>
              <span className="text-sm">{count === 1 ? "lectura" : "seguidas"}</span>
            </div>
          )}
          <Note reading={daily} />
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
            {daily.readAt
              ? <p role="status" className="mr-2 text-lg font-bold">Lectura terminada. Hasta la próxima.</p>
              : <form action={markRead.bind(null, daily.id)}><Submit pending="Guardando">He terminado de leer</Submit></form>}
            <FavoriteButton passage={daily.ref} saved={saved.has(daily.ref)} />
          </div>
          <p><Link href={chapterHref(daily.ref)}>Leer el capítulo entero</Link></p>
        </div>
      </article>

      <section className="mt-12">
        <h2>Otro pasaje</h2>
        {left > 0 ? (
          <form action={readAnother} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="grid gap-1 font-bold">Tema
              <select name="topic" className="field font-normal">
                {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <Submit pending="Buscando pasaje">Leer otro pasaje</Submit>
            <p className="py-2 text-muted">{left === 1 ? "Queda 1 hoy" : `Quedan ${left} hoy`}</p>
          </form>
        ) : (
          <p className="mt-3 text-lg">
            {premium ? `Has leído los ${limit} pasajes extra de hoy.` : "Has leído el pasaje extra de hoy."} Mañana habrá más, y
            la <Link href="/biblia">Biblia completa</Link> está siempre abierta.
            {!premium && <> Con <Link href="/suscripcion">Premium</Link> son {PREMIUM_EXTRAS_PER_DAY} al día.</>}
          </p>
        )}
        <div className="mt-6 grid gap-6">
          {extras.map((r) => (
            <article key={r.id} className="sheet grid gap-5 md:grid-cols-2 md:gap-12">
              <Scripture passage={r.ref} />
              <div className="flex flex-col items-start gap-4">
                <Note reading={r} />
                <FavoriteButton passage={r.ref} saved={saved.has(r.ref)} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
