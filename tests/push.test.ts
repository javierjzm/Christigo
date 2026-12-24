import { createECDH, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { generateRequestDetails } from "web-push";
import { afterAll, beforeAll, expect, test } from "vitest";
import { vapidKeys } from "@/lib/reminders";

let dir: string;
beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), "verso-"));
  process.env.VERSO_DATA_DIR = dir;
});
afterAll(() => {
  delete process.env.VERSO_DATA_DIR;
  rmSync(dir, { recursive: true });
});

test("las claves se crean una vez y sirven para cifrar un aviso", () => {
  const keys = vapidKeys();
  expect(vapidKeys()).toEqual(keys);

  const device = createECDH("prime256v1");
  const request = generateRequestDetails(
    { endpoint: "https://fcm.googleapis.com/fcm/send/x", keys: { p256dh: device.generateKeys("base64url"), auth: randomBytes(16).toString("base64url") } },
    JSON.stringify({ title: "Christigo" }),
    { TTL: 3600, vapidDetails: { subject: "https://localhost:3000", ...keys } },
  );
  expect(request.headers.Authorization).toContain(keys.publicKey);
  expect(request.body?.length).toBeGreaterThan(0);
});
