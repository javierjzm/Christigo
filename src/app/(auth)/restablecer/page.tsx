import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Elegir contraseña nueva", referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (typeof token === "string" && token) return <AuthForm mode="restablecer" token={token} />;
  return (
    <div className="sheet">
      <h1>El enlace ha caducado</h1>
      <p className="mt-4"><Link href="/recuperar">Pide un enlace nuevo</Link> para cambiar la contraseña.</p>
    </div>
  );
}
