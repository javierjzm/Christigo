"use client";

import Link from "next/link";
import { useState } from "react";

export type Sample = { id: string; name: string; text: string; reference: string; note: string; question: string };

/** Muestra real de la portada: se puede leer un pasaje de cada tema sin registrarse. */
export function TryTopics({ samples }: { samples: Sample[] }) {
  const [id, setId] = useState(samples[0].id);
  const sample = samples.find((s) => s.id === id)!;
  return (
    <section aria-label="Prueba un tema">
      <fieldset className="mb-5">
        <legend className="mb-3 text-lg">Elige un tema y lee, sin cuenta:</legend>
        <div className="flex flex-wrap gap-2">
          {samples.map((s) => (
            <label key={s.id} className="choice py-1.5!">
              <input type="radio" name="topic" value={s.id} checked={s.id === id} onChange={() => setId(s.id)} />
              {s.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="spread" aria-live="polite">
        <blockquote>
          <p className="scripture scripture-initial">{sample.text}</p>
          <footer className="mt-4 font-bold">{sample.reference}</footer>
        </blockquote>
        <div className="flex flex-col gap-5 text-lg">
          <p>{sample.note}</p>
          <p className="font-text text-2xl font-bold">{sample.question}</p>
          <div className="mt-auto pt-4">
            <Link href="/registro" className="btn">Crear cuenta gratis</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
