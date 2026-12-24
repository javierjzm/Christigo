"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/hoy", "Hoy"], ["/planes", "Planes"], ["/biblia", "Biblia"],
  ["/guardados", "Guardados"], ["/progreso", "Progreso"], ["/cuenta", "Cuenta"],
];

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Principal" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex gap-1">
        {LINKS.map(([href, label]) => {
          const active = path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`block rounded px-3 py-2 no-underline! ${active ? "bg-page font-bold text-ink" : "text-ink hover:underline!"}`}>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
