import { Nav } from "@/components/nav";
import { Logo } from "@/components/ui";
import { requireMember } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireMember();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <header className="flex flex-col gap-2 py-5 md:flex-row md:items-center md:justify-between">
        <Logo href="/hoy" />
        <Nav />
      </header>
      <main className="pt-4">{children}</main>
    </div>
  );
}
