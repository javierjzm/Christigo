import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearStores, loadStores } from "./local";
import { cancelReminders } from "./reminders";
import { request, ServerError, setToken, whenUnauthorized } from "./server";
import { readToken, writeToken } from "./storage";

type Session = {
  ready: boolean;
  signedIn: boolean;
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

  /** Quita del teléfono todo lo que pertenece a la cuenta. */
  const forget = useCallback(async () => {
    setToken(null);
    setSignedIn(false);
    queries.clear();
    await Promise.allSettled([writeToken(null), cancelReminders(), clearStores()]);
  }, [queries]);

  useEffect(() => {
    whenUnauthorized(() => void forget());
    Promise.all([readToken(), loadStores()])
      .then(([token]) => { setToken(token); setSignedIn(token !== null); })
      .catch(() => setSignedIn(false))
      .finally(() => setReady(true));
  }, [forget]);

  const session = useMemo<Session>(() => {
    const enter = async (path: string, body: object) => {
      const response = await request(path, { method: "POST", body });
      const token = response.headers.get("set-auth-token");
      // Al crear la cuenta, el servidor puede pedir que se confirme el correo antes de entrar.
      if (!token) throw new ServerError("confirm_email");
      await writeToken(token);
      setToken(token);
      setSignedIn(true);
    };
    return {
      ready,
      signedIn,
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
  }, [ready, signedIn, forget]);

  return <Context value={session}>{children}</Context>;
}

export function useSession() {
  const session = use(Context);
  if (!session) throw new Error("Falta SessionProvider");
  return session;
}
