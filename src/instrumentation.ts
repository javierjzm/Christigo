export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { databaseReady } = await import("./db");
  await databaseReady();

  const store = globalThis as unknown as { __versoTimer?: NodeJS.Timeout };
  clearInterval(store.__versoTimer);
  let running = false;
  store.__versoTimer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const { runReminders } = await import("./lib/reminders");
      await runReminders();
    } catch (error) {
      console.error("Fallo al revisar recordatorios", error);
    } finally {
      running = false;
    }
  }, 60_000);
  store.__versoTimer.unref();
}
