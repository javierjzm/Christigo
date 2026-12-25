import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { NEW_TESTAMENT, OLD_TESTAMENT } from "@/content/books";

export const metadata: Metadata = { title: "Biblia" };

export default function Bible() {
  return (
    <>
      <PageTitle title="Biblia">Reina-Valera 1909, completa y con la ortografía actualizada.</PageTitle>
      <div className="grid gap-8">
        {[["Antiguo Testamento", OLD_TESTAMENT], ["Nuevo Testamento", NEW_TESTAMENT]].map(([title, books]) => (
          <section key={title as string} className="sheet">
            <h2 className="mb-4">{title as string}</h2>
            <ul className="columns-2 gap-6 sm:columns-3 lg:columns-4">
              {Object.entries(books).map(([id, name]) => (
                <li key={id}><Link href={`/biblia/${id}/1`} className="block py-1.5">{name}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
