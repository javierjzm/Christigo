import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearStores, createStore, loadStores, useStore } from "./local";
import { cancelReminders } from "./reminders";
import { request, ServerError, setToken, whenUnauthorized } from "./server";
import { readToken, writeToken } from "./storage";

/** Última cuenta usada en este teléfono. "out" es que su sesión ha caducado y falta decidir si se vuelve a entrar. */
const account = createStore<{ email: string; out: boolean } | null>("verso.cuenta", null);
const plain = (email: string) => email.trim().toLowerCase();

type Session = {
  ready: boolean;
  signedIn: boolean;
  /** Correo de la cuenta cuya sesión ha caducado. */
  expired: string | null;
  /** Sigue sin cuenta tras caducar la sesión. Lo leído se queda en el teléfono. */
  stayOut: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
};

const Context = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const queries = useQueryClient();
  const last = useStore(account);
  const expired = !signedIn && last?.out ? last.email : null;

  /** La sesión ha caducado: hay que volver a entrar, pero lo que hay en el teléfono no se toca. */
  const expire = useCallback(async () => {
    const email = account.get()?.email ?? queries.getQueryData<{ email: string }>(["me"])?.email ?? "";
    account.set({ email: plain(email), out: true });
    setToken(null);
    setSignedIn(false);
    queries.clear();
    await writeToken(null).catch(() => {});
  }, [queries]);

  /** Quita del teléfono todo lo que pertenece a la cuenta. */
  const forget = useCallback(async () => {
    setToken(null);
    setSignedIn(false);
    queries.clear();
    await Promise.allSettled([writeToken(null), cancelReminders(), clearStores()]);
  }, [queries]);

  useEffect(() => {
    whenUnauthorized(() => void expire());
    Promise.all([readToken(), loadStores()])
      .then(([token]) => { setToken(token); setSignedIn(token !== null); })
      .catch(() => setSignedIn(false))
      .finally(() => setReady(true));
  }, [expire]);

  const session = useMemo<Session>(() => {
    const enter = async (path: string, body: { email: string; password: string; name?: string }) => {
      const response = await request(path, { method: "POST", body });
      const token = response.headers.get("set-auth-token");
      if (!token) throw new ServerError("server");
      // Lo que dejó en el teléfono otra cuenta no pasa a esta.
      const before = account.get()?.email;
      const email = plain(body.email);
      if (before && before !== email) await clearStores();
      account.set({ email, out: false });
      await writeToken(token);
      setToken(token);
      setSignedIn(true);
    };
    return {
      ready,
      signedIn,
      expired,
      stayOut: () => { const known = account.get(); if (known) account.set({ ...known, out: false }); },
      signIn: (email, password) => enter("/api/auth/sign-in/email", { email, password }),
      signUp: (name, email, password) => enter("/api/auth/sign-up/email", { name, email, password }),
      signOut: async () => {
        await request("/api/auth/sign-out", { method: "POST", body: {} }).catch(() => {});
        await forget();
      },
      deleteAccount: async (password) => {
        await request("/api/auth/delete-user", { method: "POST", body: { password } });
        await forget();
      },
    };
  }, [ready, signedIn, expired, forget]);

  return <Context value={session}>{children}</Context>;
}

export function useSession() {
  const session = use(Context);
  if (!session) throw new Error("Falta SessionProvider");
  return session;
}
