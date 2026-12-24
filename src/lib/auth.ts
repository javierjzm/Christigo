import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { bearer } from "better-auth/plugins/bearer";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { endSubscriptionNow } from "./billing";
import { appUrl, authSecret } from "./env";
import { sendMail } from "./mail";

function create() {
  return betterAuth({
    appName: "Faithly",
    baseURL: appUrl(),
    secret: authSecret(),
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      requireEmailVerification: Boolean(process.env.SMTP_URL),
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        // Sin await: el tiempo de respuesta no debe revelar si la cuenta existe.
        void sendMail(
          user.email,
          "Cambia tu contraseña de Faithly",
          `Abre este enlace para elegir una contraseña nueva:\n${url}\n\nSi no lo has pedido, ignora este mensaje.`,
        ).catch((error) => console.error("No se pudo enviar el correo", error));
      },
    },
    // Con correo configurado hay que confirmar la dirección: frena las cuentas en masa, que gastarían IA.
    emailVerification: {
      sendOnSignUp: Boolean(process.env.SMTP_URL),
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => {
        void sendMail(
          user.email,
          "Confirma tu correo en Faithly",
          `Abre este enlace para confirmar tu correo:\n${url}\n\nDespués vuelve a Faithly y entra con tu contraseña. Si no has creado una cuenta, ignora este mensaje.`,
        ).catch((error) => console.error("No se pudo enviar el correo", error));
      },
    },
    user: {
      deleteUser: {
        enabled: true,
        // Si Stripe falla, la baja se detiene: nadie debe seguir pagando sin cuenta.
        beforeDelete: async (user) => endSubscriptionNow(user.id),
      },
    },
    rateLimit: { enabled: process.env.NODE_ENV === "production" && !process.env.VERSO_E2E },
    telemetry: { enabled: false },
    // bearer: la app móvil guarda su sesión como token, sin cookies.
    plugins: [bearer({ requireSignature: true }), nextCookies()],
  });
}

let instance: ReturnType<typeof create> | undefined;
export const getAuth = () => (instance ??= create());
