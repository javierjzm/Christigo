import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS } from "@/content/books";
import { chapterCount, getChapter, psalmTitle } from "@/lib/bible";

type Props = { params: Promise<{ book: string; chapter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { book, chapter } = await params;
  return { title: `${BOOKS[book] ?? "Biblia"} ${chapter}` };
}

export default async function Chapter({ params }: Props) {
  const { book, chapter } = await params;
  const n = Number(chapter);
  const verses = /^\d+$/.test(chapter) ? getChapter(book, n) : null;
  if (!verses) notFound();
  const total = chapterCount(book);
  const title = psalmTitle(book, n);

  return (
    <article className="sheet mx-auto max-w-3xl">
      <p className="mb-2"><Link href="/biblia">Todos los libros</Link></p>
      <h1>{BOOKS[book]} {n}</h1>
      {title && <p className="mt-2 text-lg text-muted">{title}</p>}
      <div className="scripture mt-6">
        {verses.map((v) => (
          <p key={v.number} id={`v${v.number}`} className="mb-2 scroll-mt-6 rounded target:bg-desk">
            <sup className="mr-2 font-ui text-xs text-muted">{v.number}</sup>{v.text}
          </p>
        ))}
      </div>
      <nav aria-label="Capítulos" className="mt-8 flex flex-wrap justify-between gap-3">
        {n > 1 ? <Link className="btn btn-plain" href={`/biblia/${book}/${n - 1}`}>Capítulo {n - 1}</Link> : <span />}
        {n < total && <Link className="btn btn-plain" href={`/biblia/${book}/${n + 1}`}>Capítulo {n + 1}</Link>}
      </nav>
      {total > 1 && (
        <details className="mt-6">
          <summary className="font-bold">Ir a otro capítulo</summary>
          <ul className="mt-3 flex flex-wrap gap-1">
            {Array.from({ length: total }, (_, i) => (
              <li key={i}>
                <Link href={`/biblia/${book}/${i + 1}`} aria-current={i + 1 === n ? "page" : undefined}
                  className="grid min-h-11 min-w-11 place-content-center rounded aria-[current]:bg-desk aria-[current]:font-bold">{i + 1}</Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
