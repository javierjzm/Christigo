import { beforeEach, expect, test, vi } from "vitest";
import { PRODUCTS } from "@/data/plans";
import { buy, collect, restore, settle, whenPurchased, type Purchase, type Store } from "@/lib/purchases";
import { ServerError } from "@/lib/server";

vi.mock("@/lib/server", () => ({ api: vi.fn(), ServerError: class extends Error { constructor(public code: string) { super(code); } } }));

const purchase = (signed: string, pending = false): Purchase => ({ signed, pending, native: signed });
const failure = (code: string) => Object.assign(new Error(code), { code });
const steps: string[] = [];
function shop(more: Partial<Store> = {}): Store {
  return {
    buy: async () => [purchase("a")], owned: async () => [], waiting: async () => [], sync: async () => {},
    finish: async (p) => { steps.push(`entregada ${p.signed}`); },
    codeOf: (e) => (e as { code?: string }).code ?? "",
    ...more,
  };
}
/** Un servidor que crea una cuenta si la compra llega sin ella. */
let signedIn = false;
let accounts = 0;
const claim = async (signed: string, asked: boolean) => {
  const alone = !signedIn;
  steps.push(`servidor ${signed}${asked ? "" : " sola"}`);
  await new Promise((done) => setTimeout(done, 5));
  if (alone) accounts++;
  return { result: "ready" as const, token: alone ? "nuevo" : undefined };
};
beforeEach(() => {
  steps.length = 0; signedIn = false; accounts = 0;
  whenPurchased(async (token) => { steps.push(token ? "entra" : "actualiza"); signedIn = true; });
});

test("se activa en el servidor antes de darla por entregada", async () => {
  expect(await buy(shop(), "month", claim)).toBe("ready");
  expect(steps).toEqual(["servidor a", "entra", "entregada a"]);
});

test("la misma compra por dos caminos crea una sola cuenta", async () => {
  const store: Store = shop({ buy: async () => { void settle(store, purchase("a"), undefined, claim); return [purchase("a")]; } });
  expect(await buy(store, "month", claim)).toBe("ready");
  expect(accounts).toBe(1);
  // Mientras la persona compra, lo que llega por el aviso también es cosa suya.
  expect(steps.filter((s) => s.startsWith("servidor"))).toEqual(["servidor a", "servidor a"]);
});

test("si el servidor falla tras cobrar, se dice que está pagada y no se entrega: Apple la repite", async () => {
  const down = async () => { throw new ServerError("offline"); };
  await expect(buy(shop(), "month", down)).rejects.toMatchObject({ code: "paid" });
  expect(steps).toEqual([]);
  await collect(shop({ waiting: async () => [purchase("a")] }), claim);
  expect(steps).toEqual(["servidor a sola", "entra", "entregada a"]);
});

test("cerrar la ventana de pago no es un error, y una compra por aprobar no da Premium", async () => {
  const stop = (code: string) => shop({ buy: async () => { throw failure(code); } });
  expect(await buy(stop("user-cancelled"), "month", claim)).toBe("cancelled");
  expect(await buy(stop("deferred-payment"), "month", claim)).toBe("pending");
  expect(await buy(shop({ buy: async () => [purchase("a", true)] }), "month", claim)).toBe("pending");
  await expect(buy(stop("network-error"), "month", claim)).rejects.toMatchObject({ code: "store" });
  expect(steps).toEqual([]);
});

test("restaurar encuentra la que sigue en marcha, y si no hay lo dice", async () => {
  expect(await restore(shop(), claim)).toBe(false);
  const old = async (signed: string, asked: boolean) => (signed === "vieja" ? { result: "expired" as const } : claim(signed, asked));
  expect(await restore(shop({ owned: async () => [purchase("vieja"), purchase("b")] }), old)).toBe(true);
  expect(steps).toEqual(["entregada vieja", "servidor b", "entra", "entregada b"]);
  // No escribir la contraseña de Apple no impide mirar lo que ya sabe el teléfono.
  expect(await restore(shop({ sync: async () => { throw failure("user-cancelled"); }, owned: async () => [purchase("b")] }), claim)).toBe(true);
  await expect(restore(shop({ sync: async () => { throw failure("sync-error"); } }), claim)).rejects.toMatchObject({ code: "store" });
});

test("hay un producto por plan", () => {
  expect(Object.keys(PRODUCTS)).toEqual(["month", "year"]);
  expect(new Set(Object.values(PRODUCTS)).size).toBe(2);
});
