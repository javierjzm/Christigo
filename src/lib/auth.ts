import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { bearer } from "better-auth/plugins/bearer";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { endSubscriptionNow } from "./billing";
import { appUrl, authSecret } from "./env";
import { isGuest } from "./guest-email";
import { sendMail } from "./mail";

function create() {
  return betterAuth({
    appName: "Christigo",
    baseURL: appUrl(),
    secret: authSecret(),
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      // Confirmar el correo no frena la entrada: quien está contratando no debe salir de la app.
      // Las cuentas en masa no gastan nada, porque la IA solo funciona con Premium.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        // Sin await: el tiempo de respuesta no debe revelar si la cuenta existe.
        void sendMail(
          user.email,
          "Cambia tu contraseña de Christigo",
          `Abre este enlace para elegir una contraseña nueva:\n${url}\n\nSi no lo has pedido, ignora este mensaje.`,
        ).catch((error) => console.error("No se pudo enviar el correo", error));
      },
    },
    // Se confirma después, para poder recuperar la cuenta. La app lo recuerda mientras falte.
    emailVerification: {
      sendOnSignUp: Boolean(process.env.SMTP_URL),
      sendVerificationEmail: async ({ user, url }) => {
        if (isGuest(user)) return;
        const link = new URL(url);
        link.searchParams.set("callbackURL", "/confirmado");
        void sendMail(
          user.email,
          "Confirma tu correo en Christigo",
          `Abre este enlace para confirmar tu correo:\n${link}\n\nAsí podrás recuperar tu cuenta si olvidas la contraseña. Si no has creado una cuenta, ignora este mensaje.`,
        ).catch((error) => console.error("No se pudo enviar el correo", error));
      },
    },
    // Un año desde el último uso: quien vuelve tras unas semanas, avisado por la app, no debe encontrarse fuera.
    session: { expiresIn: 365 * 24 * 60 * 60, updateAge: 24 * 60 * 60 },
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
