"use client";

import { useState } from "react";
import { authClient, authMessage } from "@/lib/auth-client";

export function SignOut() {
  return (
    <button className="btn btn-plain" onClick={async () => {
      await authClient.signOut();
      window.location.assign("/");
    }}>Cerrar sesión</button>
  );
}

export function DeleteAccount() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <details>
      <summary className="font-bold text-ribbon">Borrar mi cuenta</summary>
      <form className="mt-4 grid max-w-md justify-items-start gap-4" onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const password = String(new FormData(event.currentTarget).get("password"));
        const { error } = await authClient.deleteUser({ password });
        if (!error) return window.location.assign("/");
        setError(authMessage(error));
        setPending(false);
      }}>
        <p>Se borran tus lecturas, pasajes guardados y preferencias, y termina la suscripción si la tienes. No se puede deshacer.</p>
        <label className="grid w-full gap-1 font-bold">Contraseña
          <input className="field font-normal" type="password" name="password" autoComplete="current-password" required />
        </label>
        {error && <p role="alert" className="font-bold text-ribbon">{error}</p>}
        <button className="btn border-ribbon! bg-ribbon! text-white!" disabled={pending}>{pending ? "Borrando" : "Borrar cuenta"}</button>
      </form>
    </details>
  );
}
