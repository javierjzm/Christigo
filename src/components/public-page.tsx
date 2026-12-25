import Link from "next/link";
import { CONTACT } from "@/content/contact";
import { Logo } from "./ui";

/** Marco de las páginas que ve cualquiera: portada, ayuda y privacidad. */
export function PublicPage({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <div className={`mx-auto flex w-full flex-1 flex-col px-5 ${wide ? "max-w-5xl" : "max-w-2xl"}`}>
        <header className="py-6"><Logo href="/" /></header>
        <main className="flex-1">{children}</main>
        <footer className="mt-16 flex flex-wrap gap-x-8 border-t border-line py-4">
          <Link href="/ayuda" className="foot-link">Ayuda</Link>
          <Link href="/privacidad" className="foot-link">Privacidad</Link>
          <a href={`mailto:${CONTACT}`} className="foot-link">{CONTACT}</a>
        </footer>
      </div>
    </div>
  );
}
