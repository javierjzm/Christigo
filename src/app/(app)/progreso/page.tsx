import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { achievements } from "@/lib/achievements";
import { localDate, longDate } from "@/lib/dates";
import { progressTotals } from "@/lib/member";
import { getReadDates } from "@/lib/readings";
import { requireMember } from "@/lib/session";
import { computeStreak, PAUSES_PER_WEEK, type DayState } from "@/lib/streak";

export const metadata: Metadata = { title: "Progreso" };

const STATE: Record<DayState, { label: string; className: string }> = {
  read: { label: "leído", className: "bg-ribbon text-white" },
  pause: { label: "pausa", className: "border-2 border-ribbon" },
  pending: { label: "hoy", className: "border-2 border-dashed border-muted" },
  none: { label: "sin lectura", className: "bg-desk" },
};

export default async function Progress() {
  const { user, profile } = await requireMember();
  const [dates, totals] = await Promise.all([getReadDates(user.id), progressTotals(user.id)]);
  const streak = computeStreak(dates, localDate(profile.timeZone));

  return (
    <>
      <PageTitle title="Tu progreso" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="sheet">
          <h2>{streak.count === 0 ? "Sin racha ahora mismo" : streak.count === 1 ? "1 lectura en tu racha" : `${streak.count} lecturas en tu racha`}</h2>
          <p className="mt-2 text-lg">{streak.total === 1 ? "1 lectura" : `${streak.total} lecturas`} en total. Este número nunca baja.</p>
          <ol className="mt-6 grid max-w-md grid-cols-7 gap-2">
            {streak.days.map((d) => (
              <li key={d.date} title={`${longDate(d.date)}: ${STATE[d.state].label}`}
                className={`grid aspect-square place-content-center rounded font-bold ${STATE[d.state].className}`}>
                <span aria-hidden>{Number(d.date.slice(8))}</span>
                <span className="sr-only">{longDate(d.date)}, {STATE[d.state].label}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-muted">
            Relleno: leído. Con borde: pausa. Tienes {PAUSES_PER_WEEK} pausas por semana, se aplican solas y son gratis.
          </p>
        </section>
        <section className="sheet">
          <h2>Logros</h2>
          <ul className="mt-4 divide-y divide-line">
            {achievements({ readings: streak.total, ...totals }).map((a) => (
              <li key={a.name} className="flex items-baseline justify-between gap-4 py-3">
                <div><p className="font-bold">{a.name}</p><p className="text-muted">{a.goal}</p></div>
                <p className="shrink-0">{a.done ? "Conseguido" : `${a.value} de ${a.target}`}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
