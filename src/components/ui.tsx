import Link from "next/link";
import { formatRef, getPassage } from "@/lib/bible";

export function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-block py-2">
      <picture>
        <source srcSet="/logo-oscuro.svg" media="(prefers-color-scheme: dark)" />
        <img src="/logo.svg" alt="Christigo, inicio" width={157} height={30} />
      </picture>
    </Link>
  );
}

/** Pasaje con números de versículo. La inicial grande solo se usa en la lectura principal. */
export function Scripture({ passage, initial = false }: { passage: string; initial?: boolean }) {
  const verses = getPassage(passage);
  return (
    <blockquote>
      <p className={`scripture ${initial ? "scripture-initial" : ""}`}>
        {verses.map((v, i) => (
          <span key={v.number}>
            {i > 0 && <sup className="mr-1 ml-0.5 font-ui text-xs text-muted">{v.number}</sup>}
            {v.text}{" "}
          </span>
        ))}
      </p>
      <footer className="mt-4 font-bold">{formatRef(passage)}</footer>
    </blockquote>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 max-w-2xl">
      <h1>{title}</h1>
      {children && <p className="mt-3 text-lg text-muted">{children}</p>}
    </header>
  );
}
