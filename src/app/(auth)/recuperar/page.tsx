import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/session";
import { webOpen } from "@/lib/site";

export const metadata: Metadata = { title: "Recuperar contraseña" };
// Si la web está abierta se sabe al pedir la página, no al compilar.
export const dynamic = "force-dynamic";

export default async function Page() {
  if (webOpen() && (await getUser())) redirect("/hoy");
  return <AuthForm mode="recuperar" />;
}
