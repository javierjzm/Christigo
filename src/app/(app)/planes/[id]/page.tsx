import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { savePlanDay } from "@/app/actions";
import { Submit } from "@/components/submit";
import { PageTitle, Scripture } from "@/components/ui";
import { planById } from "@/content/plans";
import { getDb } from "@/db";
import { planProgress } from "@/db/schema";
import { formatRef } from "@/lib/bible";
import { requireMember } from "@/lib/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ dia?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: planById((await params).id)?.name ?? "Plan" };
}

export default async function PlanPage({ params, searchParams }: Props) {
  const plan = planById((await params).id);
  if (!plan) notFound();
  const { user, premium } = await requireMember();
  const open = !plan.premium || premium;
  const rows = await getDb().select().from(planProgress)
    .where(and(eq(planProgress.userId, user.id), eq(planProgress.planId, plan.id)));
  const done = new Set(rows.map((r) => r.day));
  const next = plan.days.findIndex((_, i) => !done.has(i + 1)) + 1 || 1;
  const asked = Number((await searchParams).dia);
  const current = plan.days[asked - 1] ? asked : next;
  const day = plan.days[current - 1];

  return (
    <>
      <PageTitle title={plan.name}>{plan.summary}</PageTitle>
      {done.size === plan.days.length && <p role="status" className="mb-6 text-lg font-bold">Has completado este plan.</p>}
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <ol className="self-start rounded bg-page p-3">
          {plan.days.map((d, i) => {
            const n = i + 1;
            const label = <><span className="font-bold">{n}. {d.title}</span><span className="block text-muted">{formatRef(d.ref)}{done.has(n) && ", hecho"}</span></>;
            return (
              <li key={n}>
                {open
                  ? <Link href={`/planes/${plan.id}?dia=${n}`} aria-current={n === current ? "step" : undefined}
                      className={`block rounded px-3 py-2 text-ink no-underline! ${n === current ? "bg-desk" : "hover:underline!"}`}>{label}</Link>
                  : <div className="px-3 py-2">{label}</div>}
              </li>
            );
          })}
        </ol>
        {open ? (
          <article className="sheet">
            <h2 className="mb-5 text-3xl">{day.title}</h2>
            <Scripture passage={day.ref} />
            <p className="mt-8 font-text text-2xl font-bold">{day.question}</p>
            <form action={savePlanDay.bind(null, plan.id, current, !done.has(current))} className="mt-8">
              <Submit plain={done.has(current)} pending="Guardando">{done.has(current) ? "Marcar como pendiente" : `Terminar el día ${current}`}</Submit>
            </form>
          </article>
        ) : (
          <div className="sheet self-start">
            <h2>Este plan forma parte de Premium</h2>
            <p className="mt-3 text-lg">
              Puedes leer todos sus pasajes gratis en la <Link href="/biblia">Biblia</Link>. Con Premium los tienes ordenados,
              con preguntas y con tu avance guardado.
            </p>
            <Link href="/suscripcion" className="btn mt-6">Ver Premium</Link>
          </div>
        )}
      </div>
    </>
  );
}
