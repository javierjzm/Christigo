import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { PLANS } from "@/content/plans";
import { getDb } from "@/db";
import { planProgress } from "@/db/schema";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Planes" };

export default async function Plans() {
  const { user, premium } = await requireMember();
  const progress = await getDb().select().from(planProgress).where(eq(planProgress.userId, user.id));
  return (
    <>
      <PageTitle title="Planes de siete días">Sigue el orden y ve a tu ritmo. No hace falta que sean siete días seguidos.</PageTitle>
      <ul className="divide-y divide-line rounded bg-page">
        {PLANS.map((plan) => {
          const done = progress.filter((p) => p.planId === plan.id).length;
          return (
            <li key={plan.id} className="grid gap-3 p-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <h2><Link href={`/planes/${plan.id}`}>{plan.name}</Link></h2>
                <p className="mt-1 text-lg">{plan.summary}</p>
              </div>
              <p className="font-bold">
                {done > 0 ? `${done} de 7 días` : plan.premium ? (premium ? "Incluido en Premium" : "Premium") : "Gratis"}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
