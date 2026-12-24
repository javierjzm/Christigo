import { exportData } from "@/lib/export";
import { getUser } from "@/lib/session";

export async function GET() {
  const user = await getUser();
  if (!user) return new Response("Entra en tu cuenta para descargar tus datos", { status: 401 });
  return new Response(JSON.stringify(await exportData(user), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="christigo-datos.json"',
      "Cache-Control": "no-store",
    },
  });
}
