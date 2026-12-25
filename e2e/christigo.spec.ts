import { expect, test } from "@playwright/test";

const password = "una-clave-larga";

test("recorrido completo de una persona nueva", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const email = `ana-${Date.now()}@example.com`;

  await page.goto("/web");
  await page.getByLabel("Perdón").check();
  await expect(page.getByText("Lucas 15:20")).toBeVisible();
  await page.getByRole("link", { name: "Crear cuenta gratis" }).click();

  await page.getByLabel("Nombre").fill("Ana");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel(/Contraseña/).fill(password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  // Sin permiso no se guardan temas.
  await page.waitForURL("/empezar");
  await page.getByLabel(/^Calma/).check();
  await page.getByRole("button", { name: "Guardar y empezar" }).click();
  await expect(page.getByText(/necesitamos que marques el permiso/)).toBeVisible();
  await page.getByLabel(/Permito que Christigo guarde/).check();
  await page.getByRole("button", { name: "Guardar y empezar" }).click();

  await page.waitForURL("/hoy");
  await page.getByRole("button", { name: "He terminado de leer" }).click();
  await expect(page.getByText("Lectura terminada")).toBeVisible();
  await page.getByRole("button", { name: "Guardar pasaje" }).click();
  await expect(page.getByRole("button", { name: "Quitar de guardados" })).toBeVisible();
  await page.getByRole("button", { name: "Leer otro pasaje" }).click();
  await expect(page.getByText("Has leído el pasaje extra de hoy.")).toBeVisible();

  await page.goto("/planes/salmos");
  await page.getByRole("button", { name: "Terminar el día 1" }).click();
  await expect(page.getByRole("heading", { name: "Mirar el cielo" })).toBeVisible();
  // Leer es gratis: todos los planes se abren sin Premium.
  await page.goto("/planes/rut");
  await expect(page.getByRole("heading", { name: "Tres viudas" })).toBeVisible();

  await page.goto("/suscripcion");
  await page.getByLabel(/Mensual/).check();
  await page.getByRole("button", { name: "Ir al pago" }).click();
  await page.getByRole("button", { name: "Activar Premium de prueba" }).click();
  await page.waitForURL("/suscripcion");

  // Cancelar es un solo clic y conserva lo pagado.
  await page.goto("/suscripcion");
  await page.getByRole("button", { name: "Cancelar suscripción" }).click();
  await expect(page.getByText(/Mantienes Premium hasta el/)).toBeVisible();

  await page.goto("/progreso");
  await expect(page.getByText("1 lectura en tu racha")).toBeVisible();
  await page.goto("/guardados");
  await expect(page.locator("article")).toHaveCount(1);
  await page.goto("/biblia/JOH/3");
  await expect(page.getByRole("heading", { name: "Juan 3" })).toBeVisible();

  const data = await (await page.request.get("/cuenta/exportar")).json();
  expect(data.cuenta.correo).toBe(email);
  expect(data.preferencias[0].topics).toEqual(["calma"]);

  // Retirar el permiso borra los temas.
  await page.goto("/cuenta");
  await page.getByLabel(/^Calma/).uncheck();
  await page.getByRole("button", { name: "Guardar preferencias" }).click();
  await expect(page.getByText("Preferencias guardadas.")).toBeVisible();
  expect((await (await page.request.get("/cuenta/exportar")).json()).preferencias[0].topicsConsentAt).toBeNull();

  await page.getByText("Borrar mi cuenta").click();
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Borrar cuenta" }).click();
  await page.waitForURL("/");
  await page.goto("/entrar");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("no coinciden")).toBeVisible();
  expect(errors).toEqual([]);
});

test("las páginas privadas piden entrar", async ({ page, request }) => {
  for (const path of ["/hoy", "/cuenta", "/progreso", "/suscripcion"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/entrar");
  }
  expect((await request.get("/cuenta/exportar")).status()).toBe(401);
});

test("en móvil nada se sale de la pantalla", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/", "/web", "/ayuda", "/registro", "/privacidad"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});

test("con la web cerrada solo quedan las páginas públicas", async ({ page, request }) => {
  const site = "http://localhost:3102";
  for (const path of ["/hoy", "/entrar", "/registro", "/web", "/suscripcion", "/biblia/JOH/3", "/cuenta/exportar", "/empezar"]) {
    await page.goto(site + path);
    await expect(page, path).toHaveURL(`${site}/`);
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu Biblia como amigo");
  for (const [path, title] of [["/ayuda", "Ayuda"], ["/privacidad", "Cómo tratamos tus datos"], ["/recuperar", "Recuperar contraseña"], ["/confirmado", "Correo confirmado"], ["/confirmado?error=TOKEN_EXPIRED", "El enlace ha caducado"], ["/restablecer", "El enlace ha caducado"]]) {
    await page.goto(site + path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  }
  expect((await request.post(`${site}/`, { headers: { "next-action": "x" } })).status()).toBe(404);
  // La API de la app no pasa por ahí.
  expect((await request.get(`${site}/api/v1/store`)).status()).toBe(200);
  expect((await request.get(`${site}/api/v1/me`)).status()).toBe(401);
});
