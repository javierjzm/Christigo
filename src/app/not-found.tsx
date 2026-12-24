import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-20">
      <div className="sheet">
        <h1>Esta página no existe</h1>
        <p className="mt-4 text-lg">Puede que el enlace esté incompleto. <Link href="/">Volver al inicio</Link></p>
      </div>
    </main>
  );
}
