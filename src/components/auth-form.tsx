"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient, authMessage } from "@/lib/auth-client";

type Mode = "entrar" | "registro" | "recuperar" | "restablecer";

const TEXT: Record<Mode, { title: string; button: string; pending: string }> = {
  entrar: { title: "Entrar", button: "Entrar", pending: "Entrando" },
  registro: { title: "Crear cuenta", button: "Crear cuenta", pending: "Creando cuenta" },
  recuperar: { title: "Recuperar contraseña", button: "Enviar enlace", pending: "Enviando enlace" },
  restablecer: { title: "Elegir contraseña nueva", button: "Guardar contraseña", pending: "Guardando contraseña" },
};

export function AuthForm({ mode, token }: { mode: Mode; token?: string }) {
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [pending, setPending] = useState(false);
  const text = TEXT[mode];

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    setPending(true);
    setError("");

    const { data: result, error } =
      mode === "entrar" ? await authClient.signIn.email({ email, password })
      : mode === "registro" ? await authClient.signUp.email({ name, email, password })
      : mode === "recuperar" ? await authClient.requestPasswordReset({ email, redirectTo: "/restablecer" })
      : await authClient.resetPassword({ newPassword: password, token });

    if (error) {
      setError(authMessage(error));
      setPending(false);
    } else if (mode === "recuperar") {
      setDone("Si hay una cuenta con ese correo, recibirás un enlace en unos minutos. Si no lo ves, mira en el correo no deseado.");
    } else if (mode === "restablecer") {
      setDone("Contraseña guardada. Vuelve a la app y entra con ella.");
    } else if (mode === "registro" && result && "token" in result && !result.token) {
      setDone("Te hemos enviado un enlace. Ábrelo para confirmar tu correo y después entra.");
    } else {
      window.location.assign(mode === "registro" ? "/empezar" : "/hoy");
    }
  }

  if (done) {
    return (
      <div className="sheet">
        <h1>{text.title}</h1>
        <p role="status" className="mt-4">{done}</p>
        {mode === "registro" && <p className="mt-6"><Link href="/entrar">Ir a entrar</Link></p>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="sheet grid gap-5">
      <h1>{text.title}</h1>
      {mode === "registro" && (
        <label className="grid gap-1 font-bold">Nombre
          <input className="field font-normal" name="name" autoComplete="given-name" required maxLength={80} />
        </label>
      )}
      {mode !== "restablecer" && (
        <label className="grid gap-1 font-bold">Correo
          <input className="field font-normal" name="email" type="email" autoComplete="email" required />
        </label>
      )}
      {mode !== "recuperar" && (
        <label className="grid gap-1 font-bold">
          {mode === "entrar" ? "Contraseña" : "Contraseña, mínimo 8 caracteres"}
          <input className="field font-normal" name="password" type="password" required minLength={mode === "entrar" ? undefined : 8}
            autoComplete={mode === "entrar" ? "current-password" : "new-password"} />
        </label>
      )}
      {error && <p role="alert" className="font-bold text-ribbon">{error}</p>}
      <button className="btn" disabled={pending}>{pending ? text.pending : text.button}</button>
      {mode === "entrar" && (
        <p>¿No tienes cuenta? <Link href="/registro">Crear cuenta</Link>. <br /><Link href="/recuperar">He olvidado la contraseña</Link></p>
      )}
      {mode === "registro" && (
        <p>¿Ya tienes cuenta? <Link href="/entrar">Entrar</Link>. <br />Consulta <Link href="/privacidad">cómo tratamos tus datos</Link>.</p>
      )}
    </form>
  );
}
