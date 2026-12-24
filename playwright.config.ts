import { defineConfig } from "@playwright/test";

// Usa Microsoft Edge instalado, sin descargar otro navegador. Necesita `npm run build` antes.
export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  workers: 1,
  use: { actionTimeout: 8_000, navigationTimeout: 15_000, baseURL: "http://localhost:3100", channel: process.env.PW_CHANNEL ?? "msedge", locale: "es-ES", timezoneId: "Europe/Madrid" },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100",
    env: { APP_URL: "http://localhost:3100", VERSO_DATA_DIR: ".data-e2e", VERSO_E2E: "1", VERSO_DEMO_BILLING: "1", STRIPE_SECRET_KEY: "", OPENROUTER_API_KEY: "", DATABASE_URL: process.env.E2E_DATABASE_URL ?? "" },
  },
});
