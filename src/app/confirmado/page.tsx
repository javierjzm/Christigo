import type { Metadata } from "next";
import { PublicPage } from "@/components/public-page";

export const metadata: Metadata = { title: "Confirmar el correo", referrer: "no-referrer" };

/** Aquí lleva el enlace del correo. Si no vale, llega con "error". */
export default async function Confirmed({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <PublicPage>
      <h1>{error ? "El enlace ha caducado" : "Correo confirmado"}</h1>
      <p className="mt-4 text-lg">
        {error ? "Pide otro en la app: entra en «Tú», «Tu cuenta», y toca «Enviar otro enlace»." : "Ya puedes volver a la app."}
      </p>
    </PublicPage>
  );
}
