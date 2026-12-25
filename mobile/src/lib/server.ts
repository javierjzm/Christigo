import Constants from "expo-constants";
import { fetch } from "expo/fetch";
import { z } from "zod";

/** En desarrollo el servidor está en el mismo equipo que sirve la app; en producción se define al compilar. */
function serverUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/$/, "");
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return `http://${host || "localhost"}:3000`;
}
export const SERVER = serverUrl();

export type ErrorCode =
  | "offline" | "unauthorized" | "no_profile" | "consent" | "limit" | "premium" | "invalid"
  | "not_found" | "unavailable" | "expired" | "server" | "too_many" | "private" | "store" | "paid" | "apple";

export class ServerError extends Error {
  constructor(public code: ErrorCode | (string & {})) { super(code); }
}

let token: string | null = null;
let onUnauthorized = () => {};
export function setToken(value: string | null) { token = value; }
export const getToken = () => token;
export function whenUnauthorized(callback: () => void) { onUnauthorized = callback; }

type Options = { method?: string; body?: unknown; signal?: AbortSignal };

export async function request(path: string, { method = "GET", body, signal }: Options = {}) {
  const sent = token;
  let response;
  try {
    response = await fetch(`${SERVER}${path}`, {
      method,
      signal,
      credentials: "omit",
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(sent && { Authorization: `Bearer ${sent}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ServerError("offline");
  }
  if (response.ok) return response;
  const detail = (await response.json().catch(() => ({}))) as { error?: string; code?: string };
  // Solo se cierra la sesión que ha fallado, no otra abierta mientras tanto.
  // Escribir mal la contraseña al entrar también da 401, y no dice nada de la sesión que ya hay.
  if (response.status === 401 && sent && sent === token && path.startsWith("/api/v1/")) onUnauthorized();
  if (response.status === 429) throw new ServerError("too_many");
  throw new ServerError(detail.error ?? detail.code ?? "server");
}

export async function api<T>(schema: z.ZodType<T>, method: string, path: string, body?: unknown): Promise<T> {
  const response = await request(`/api/v1/${path}`, { method, body });
  return schema.parse(await response.json());
}

const messages: Record<string, string> = {
  offline: "No hay conexión a internet. Comprueba el wifi o los datos del móvil y vuelve a intentarlo.",
  limit: "Por hoy no puedes pedir más. Mañana podrás otra vez.",
  premium: "Eso es de Premium. Puedes ver los planes en «Tú», «Ver Premium».",
  consent: "Hace falta tu permiso para eso. Lo encuentras en «Tú», «Permisos de IA».",
  private: "Eso no lo guardo: ni salud, ni violencia, ni vida sexual, ni nombres propios. Escríbelo de otra forma.",
  not_found: "Eso ya no está: puede que lo hayas borrado. Vuelve atrás.",
  unavailable: "Ahora mismo no puedo contestar. No es cosa tuya: prueba otra vez dentro de unos minutos.",
  store: "La App Store no ha terminado la operación. No se ha activado nada: vuelve a intentarlo en un momento.",
  paid: "Apple ha aceptado tu compra, pero no he podido activarla. No pagues otra vez: se activa sola al abrir la app con internet, o tocando «Restaurar compras».",
  apple: "Esa suscripción se lleva en Apple. En tu iPhone: Ajustes, tu nombre, Suscripciones.",
  INVALID_EMAIL_OR_PASSWORD: "El correo o la contraseña no coinciden.",
  USER_ALREADY_EXISTS: "Ya hay una cuenta con ese correo. Entra con tu contraseña.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya hay una cuenta con ese correo. Entra con tu contraseña.",
  INVALID_EMAIL: "Revisa el correo: falta algo.",
  PASSWORD_TOO_SHORT: "La contraseña necesita al menos ocho caracteres.",
  INVALID_PASSWORD: "La contraseña no es correcta.",
  too_many: "Demasiados intentos. Espera un minuto y vuelve a probar.",
};
export function errorText(error: unknown) {
  const code = error instanceof ServerError ? error.code : "";
  return messages[code] ?? "Algo ha fallado en Christigo. Vuelve a intentarlo en un momento.";
}
