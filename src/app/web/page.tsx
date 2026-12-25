import Link from "next/link";
import { TryTopics } from "@/components/try-topics";
import { Logo } from "@/components/ui";
import { TOPICS } from "@/content/topics";
import { formatRef, getPassage } from "@/lib/bible";
import { PRICES } from "@/lib/billing";
import { getUser } from "@/lib/session";

export default async function Landing() {
  const user = await getUser();
  const samples = TOPICS.map((t) => ({
    id: t.id,
    name: t.name,
    text: getPassage(t.passages[0].ref).map((v) => v.text).join(" "),
    reference: formatRef(t.passages[0].ref),
    note: t.passages[0].note,
    question: t.questions[0],
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="flex items-center justify-between gap-4">
        <Logo href="/" />
        {user ? <Link href="/hoy" className="btn">Ir a mi lectura</Link> : <Link href="/entrar" className="font-bold">Entrar</Link>}
      </header>

      <main>
        <div className="max-w-3xl py-10 sm:py-14">
          <h1 className="text-4xl sm:text-6xl">Un pasaje de la Biblia al día, con tiempo para pensarlo</h1>
          <p className="mt-5 max-w-xl text-xl text-muted">
            Christigo te propone una lectura breve, te cuenta de dónde sale y te deja con una pregunta.
          </p>
        </div>

        <TryTopics samples={samples} />

        <div className="grid gap-10 py-16 md:grid-cols-2 md:gap-16">
          <section>
            <h2>Qué encontrarás</h2>
            <ul className="mt-4 grid gap-3 text-lg">
              <li>Una lectura diaria sobre los temas que tú elijas, o variada si prefieres no elegir.</li>
              <li>Planes de siete días para leer con continuidad.</li>
              <li>La Biblia Reina-Valera 1909 completa.</li>
              <li>Una racha con dos pausas libres por semana, porque hay días que no se puede.</li>
            </ul>
          </section>
          <section>
            <h2>Cuánto cuesta</h2>
            <p className="mt-4 text-lg">
              La lectura diaria, la Biblia y dos planes son gratis. Premium abre todos los planes y más pasajes al día
              por {PRICES.month.label} al mes o {PRICES.year.label} al año.
            </p>
            <p className="mt-3 text-lg">Se cancela con un botón, desde la página de suscripción.</p>
          </section>
        </div>
      </main>

      <footer className="border-t border-line py-6">
        <Link href="/privacidad">Privacidad</Link>
      </footer>
    </div>
  );
}
