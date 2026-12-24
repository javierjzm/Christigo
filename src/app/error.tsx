"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-20">
      <div className="sheet">
        <h1>No se ha podido cargar la página</h1>
        <p className="mt-4 mb-6 text-lg">Tus datos guardados siguen ahí.</p>
        <button className="btn" onClick={reset}>Volver a intentarlo</button>
      </div>
    </main>
  );
}
