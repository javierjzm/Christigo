import { expect, test, vi } from "vitest";
import { connect } from "@/db";

const mails: { to: string; text: string }[] = [];
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ set() {} }) }));
vi.mock("@/lib/mail", () => ({ sendMail: async (to: string, _subject: string, text: string) => { mails.push({ to, text }); } }));

test("con correo configurado no se entra hasta confirmar la dirección", async () => {
  Object.assign(process.env, { BETTER_AUTH_SECRET: "secreto-de-prueba-de-32-caracteres!!", SMTP_URL: "smtp://prueba" });
  delete process.env.DATABASE_URL;
  const connection = connect(undefined, "memory://");
  Object.assign(globalThis, { __versoDb: connection });
  await connection.ready;
  const { getAuth } = await import("@/lib/auth");
  const send = (path: string, body: object) => getAuth().handler(new Request(`http://localhost:3000/api/auth/${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }));
  const login = { email: "ana@example.com", password: "una-clave-larga" };

  const created = await send("sign-up/email", { name: "Ana", ...login });
  expect(created.status).toBe(200);
  expect(created.headers.get("set-auth-token")).toBeNull();

  const refused = await send("sign-in/email", login);
  expect(refused.status).toBe(403);
  expect(await refused.json()).toMatchObject({ code: "EMAIL_NOT_VERIFIED" });

  expect(mails[0].to).toBe("ana@example.com");
  await getAuth().handler(new Request(/http\S+/.exec(mails[0].text)![0]));
  expect((await send("sign-in/email", login)).headers.get("set-auth-token")).toBeTruthy();
});
