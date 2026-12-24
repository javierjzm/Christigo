import { expect, test, vi } from "vitest";
import { connect } from "@/db";

const mails: { to: string; text: string }[] = [];
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ set() {} }) }));
vi.mock("@/lib/mail", () => ({ sendMail: async (to: string, _subject: string, text: string) => { mails.push({ to, text }); } }));

test("con correo configurado se entra al momento y la dirección se confirma después", async () => {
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
  const token = created.headers.get("set-auth-token")!;
  const { GET } = await import("@/app/api/v1/[...path]/route");
  const me = async () => (await GET(new Request("http://localhost:3000/api/v1/me", { headers: { Authorization: `Bearer ${token}` } }),
    { params: Promise.resolve({ path: ["me"] }) })).json();
  expect(await me()).toMatchObject({ email: "ana@example.com", confirmEmail: true });

  // Quien ya tenía cuenta lo sabe al momento, en vez de esperar un correo que no llega.
  const again = await send("sign-up/email", { name: "Ana", ...login });
  expect(again.status).toBe(422);
  expect(await again.json()).toMatchObject({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" });

  expect(mails[0].to).toBe("ana@example.com");
  await getAuth().handler(new Request(/http\S+/.exec(mails[0].text)![0]));
  expect(await me()).toMatchObject({ confirmEmail: false });
});
