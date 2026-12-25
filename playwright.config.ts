import { defineConfig } from "@playwright/test";

const server = (port: number, env: Record<string, string>) => ({
  command: `npx next start -p ${port}`,
  url: `http://localhost:${port}/api/salud`,
  env: { APP_URL: `http://localhost:${port}`, VERSO_E2E: "1", VERSO_DEMO_BILLING: "1", STRIPE_SECRET_KEY: "", OPENROUTER_API_KEY: "", SMTP_URL: "", ...env },
});

// Usa Microsoft Edge instalado, sin descargar otro navegador. Necesita `npm run build` antes.
export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  workers: 1,
  use: { actionTimeout: 8_000, navigationTimeout: 15_000, baseURL: "http://localhost:3100", channel: process.env.PW_CHANNEL ?? "msedge", locale: "es-ES", timezoneId: "Europe/Madrid" },
  // Dos servidores: la web antigua abierta y, en el otro puerto, cerrada como la ve la gente.
  webServer: [server(3100, { WEB_APP: "1", VERSO_DATA_DIR: ".data-e2e", DATABASE_URL: process.env.E2E_DATABASE_URL ?? "" }), server(3102, { WEB_APP: "", VERSO_DATA_DIR: ".data-e2e/cerrada", DATABASE_URL: "" })],
});
