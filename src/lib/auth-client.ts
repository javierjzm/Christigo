import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "El correo o la contraseña no coinciden.",
  USER_ALREADY_EXISTS: "Ya hay una cuenta con ese correo. Prueba a entrar.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya hay una cuenta con ese correo. Prueba a entrar.",
  PASSWORD_TOO_SHORT: "La contraseña necesita al menos 8 caracteres.",
  PASSWORD_TOO_LONG: "La contraseña es demasiado larga.",
  INVALID_EMAIL: "Revisa el correo, parece incompleto.",
  INVALID_PASSWORD: "La contraseña no es correcta.",
  EMAIL_NOT_VERIFIED: "Confirma tu correo con el enlace que te acabamos de enviar y vuelve a entrar.",
  INVALID_TOKEN: "El enlace ha caducado. Pide uno nuevo.",
};

export function authMessage(error: { code?: string; status?: number }) {
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];
  if (error.status === 429) return "Demasiados intentos. Espera un minuto y vuelve a probar.";
  return "No se ha podido completar. Comprueba la conexión y vuelve a intentarlo.";
}
