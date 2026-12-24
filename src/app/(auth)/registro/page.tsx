import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function Page() {
  if (await getUser()) redirect("/hoy");
  return <AuthForm mode="registro" />;
}
