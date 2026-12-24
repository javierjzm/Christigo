import { expect, test } from "vitest";
import { achievements } from "@/lib/achievements";
import { addInterval, isPremium, YEARLY_SAVING_CENTS } from "@/lib/billing";
import { localDate, localHour, weekStart } from "@/lib/dates";
import { reminderDue } from "@/lib/reminders";

const sub = (over = {}) => ({
  userId: "u", provider: "stripe" as const, interval: "month" as const, status: "active", stripeCustomerId: null,
  stripeSubscriptionId: "s", currentPeriodEnd: new Date("2026-03-10T00:00:00Z"), cancelAtPeriodEnd: false,
  updatedAt: new Date(), ...over,
});

test("Premium se mantiene hasta el final de lo pagado", () => {
  const before = new Date("2026-03-09T00:00:00Z");
  const after = new Date("2026-03-10T00:00:01Z");
  expect(isPremium(null)).toBe(false);
  expect(isPremium(sub({ cancelAtPeriodEnd: true }), before)).toBe(true);
  expect(isPremium(sub({ cancelAtPeriodEnd: true }), after)).toBe(false);
  expect(isPremium(sub(), after)).toBe(true);
  expect(isPremium(sub(), new Date("2026-03-14T00:00:00Z"))).toBe(false);
  expect(isPremium(sub({ status: "past_due" }), before)).toBe(false);
});

test("un mes desde el 31 de enero no salta a marzo", () => {
  expect(addInterval(new Date("2026-01-31T10:00:00Z"), "month").toISOString()).toBe("2026-02-28T10:00:00.000Z");
  expect(addInterval(new Date("2028-02-29T10:00:00Z"), "year").toISOString()).toBe("2029-02-28T10:00:00.000Z");
});

test("el ahorro anual anunciado es el real", () => {
  expect(YEARLY_SAVING_CENTS).toBe(999 * 12 - 5999);
});

test("fechas locales", () => {
  const now = new Date("2026-03-01T23:30:00Z");
  expect(localDate("Europe/Madrid", now)).toBe("2026-03-02");
  expect(localDate("America/Mexico_City", now)).toBe("2026-03-01");
  expect(localHour("Europe/Madrid", now)).toBe(0);
  expect(weekStart("2026-03-08")).toBe("2026-03-02");
});

test("recordatorio solo a la hora elegida y una vez al día", () => {
  const now = new Date("2026-03-02T08:15:00Z");
  const p = { reminderHour: 9, lastReminderDate: null, timeZone: "Europe/Madrid" };
  expect(reminderDue(p, now)).toBe(true);
  expect(reminderDue({ ...p, lastReminderDate: "2026-03-02" }, now)).toBe(false);
  expect(reminderDue({ ...p, reminderHour: 10 }, now)).toBe(false);
  expect(reminderDue({ ...p, reminderHour: null }, now)).toBe(false);
});

test("logros", () => {
  const list = achievements({ readings: 8, plansDone: 0, favorites: 3 });
  expect(list.filter((a) => a.done).map((a) => a.name)).toEqual(["Primera página", "Siete lecturas"]);
  expect(list.find((a) => a.name === "Treinta lecturas")?.value).toBe(8);
});
