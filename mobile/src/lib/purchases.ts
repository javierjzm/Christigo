import { z } from "zod";
import type { Interval } from "./offer";
import { api, ServerError } from "./server";

/** Una compra de la tienda. "native" es lo que hay que devolverle para darla por entregada. */
export type Purchase = { signed: string; pending: boolean; native: unknown };
export type Store = {
  buy: (interval: Interval) => Promise<Purchase[]>;
  owned: () => Promise<Purchase[]>;
  waiting: () => Promise<Purchase[]>;
  sync: () => Promise<void>;
  finish: (purchase: Purchase) => Promise<void>;
  codeOf: (error: unknown) => string;
};
export type Bought = "ready" | "cancelled" | "pending";

const Claim = z.object({ result: z.enum(["ready", "expired", "elsewhere"]), token: z.string().optional() });
type Claim = z.infer<typeof Claim>;
const claimIt = (purchase: string, asked: boolean) => api(Claim, "POST", "subscription/apple", { purchase, asked });

/** Quien compra sin cuenta recibe una, con su token. Lo pone la sesión. */
let onReady: (token?: string) => Promise<void> = async () => {};
export const whenPurchased = (callback: typeof onReady) => { onReady = callback; };

let asking = false;
let queue: Promise<unknown> = Promise.resolve();

/**
 * Lleva la compra al servidor y solo después se la da por entregada a Apple: si algo falla a medias, Apple la repite.
 * De una en una: la misma compra llega por dos caminos y, sin cuenta, crearía dos.
 */
export function settle(store: Store, purchase: Purchase, asked = asking, claim = claimIt): Promise<Claim["result"]> {
  const turn = queue.then(async () => {
    const { result, token } = await claim(purchase.signed, asked);
    if (result === "ready") await onReady(token);
    await store.finish(purchase).catch(() => {});
    return result;
  });
  queue = turn.catch(() => {});
  return turn;
}

const CANCELLED = "user-cancelled";
const WAITING = ["pending", "deferred-payment"];

export async function buy(store: Store, interval: Interval, claim = claimIt): Promise<Bought> {
  asking = true;
  try {
    let bought;
    try {
      bought = await store.buy(interval);
    } catch (error) {
      const code = store.codeOf(error);
      if (code === CANCELLED) return "cancelled";
      if (WAITING.includes(code)) return "pending";
      throw new ServerError("store");
    }
    // Una cuenta infantil o de empresa puede necesitar que otra persona lo apruebe.
    const [done] = bought.filter((p) => !p.pending);
    if (!done) return bought.length ? "pending" : "cancelled";
    // Apple ya ha cobrado: el mensaje no puede decir que la compra ha fallado.
    const result = await settle(store, done, true, claim).catch(() => null);
    if (result !== "ready") throw new ServerError("paid");
    return "ready";
  } finally {
    asking = false;
  }
}

/** Busca una suscripción en la cuenta de Apple del teléfono. Falso si no hay ninguna en marcha. */
export async function restore(store: Store, claim = claimIt): Promise<boolean> {
  let owned;
  try {
    // Apple pide que esto lo empiece la persona: puede sacar la contraseña.
    await store.sync().catch((error) => { if (store.codeOf(error) !== CANCELLED) throw error; });
    owned = await store.owned();
  } catch { throw new ServerError("store"); }
  for (const purchase of owned) if (await settle(store, purchase, true, claim) === "ready") return true;
  return false;
}

/** Al abrir la app: lo que se pagó y no se pudo activar, y las renovaciones. */
export async function collect(store: Store, claim = claimIt) {
  for (const purchase of await store.waiting()) if (!purchase.pending) await settle(store, purchase, asking, claim);
}
