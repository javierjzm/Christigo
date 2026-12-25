import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearStores, createStore, loadStores, useStore } from "./local";
import { cancelReminders } from "./reminders";
import { whenPurchased } from "./purchases";
import { getToken, request, ServerError, setToken, whenUnauthorized } from "./server";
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
  /** Entra con la cuenta sin correo que se crea al comprar. */
  adopt: (token: string) => Promise<void>;
  /** Pone nombre, correo y contraseña a esa cuenta. */
  nameGuest: (name: string, email: string, password: string) => Promise<void>;
  /** Borra esa cuenta, que no tiene contraseña que pedir. */
  deleteGuest: () => Promise<void>;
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
    // Una cuenta sin correo no se puede volver a abrir escribiéndolo: se sigue sin cuenta, y la compra se restaura.
    account.set(email ? { email: plain(email), out: true } : null);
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

  const adopt = useCallback(async (token: string) => {
    account.set(null);
    await writeToken(token);
    setToken(token);
    setSignedIn(true);
  }, []);

  useEffect(() => whenPurchased(async (token) => {
    if (token) await adopt(token);
    else await queries.invalidateQueries({ queryKey: ["me"] });
  }), [adopt, queries]);

  useEffect(() => {
    whenUnauthorized(() => void expire());
    Promise.all([readToken(), loadStores()])
      .then(([token]) => { setToken(token); setSignedIn(token !== null); })
      .catch(() => setSignedIn(false))
      .finally(() => setReady(true));
  }, [expire]);

  const session = useMemo<Session>(() => {
    const enter = async (path: string, body: { email: string; password: string; name?: string }) => {
      const guest = queries.getQueryData<{ guest?: boolean }>(["me"])?.guest ? getToken() : null;
      const response = await request(path, { method: "POST", body });
      const token = response.headers.get("set-auth-token");
      if (!token) throw new ServerError("server");
      // Lo que dejó en el teléfono otra cuenta no pasa a esta.
      const before = account.get()?.email;
      const email = plain(body.email);
      if (before && before !== email) await clearStores();
      setToken(token);
      if (guest) {
        // Lo que hizo sin correo pasa a su cuenta. Si falla, sigue como estaba y puede repetirlo.
        try { await request("/api/v1/guest/join", { method: "POST", body: { token: guest } }); }
        catch (error) { setToken(guest); throw error; }
      }
      account.set({ email, out: false });
      await writeToken(token);
      setSignedIn(true);
      if (guest) await queries.resetQueries();
    };
    return {
      ready,
      signedIn,
      expired,
      stayOut: () => { const known = account.get(); if (known) account.set({ ...known, out: false }); },
      signIn: (email, password) => enter("/api/auth/sign-in/email", { email, password }),
      signUp: (name, email, password) => enter("/api/auth/sign-up/email", { name, email, password }),
      adopt,
      nameGuest: async (name, email, password) => {
        await request("/api/v1/guest", { method: "PUT", body: { name, email, password } });
        account.set({ email: plain(email), out: false });
        void queries.invalidateQueries({ queryKey: ["me"] });
      },
      deleteGuest: async () => {
        await request("/api/v1/guest", { method: "DELETE" });
        await forget();
      },
      signOut: async () => {
        await request("/api/auth/sign-out", { method: "POST", body: {} }).catch(() => {});
        await forget();
      },
      deleteAccount: async (password) => {
        await request("/api/auth/delete-user", { method: "POST", body: { password } });
        await forget();
      },
    };
  }, [ready, signedIn, expired, forget, adopt, queries]);

  return <Context value={session}>{children}</Context>;
}

export function useSession() {
  const session = use(Context);
  if (!session) throw new Error("Falta SessionProvider");
  return session;
}
