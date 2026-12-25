import { isRunningInExpoGo } from "expo";
import type * as Iap from "expo-iap";
import { Platform } from "react-native";
import { PRODUCTS } from "@/data/plans";
import type { Interval, Prices } from "./offer";
import type { Purchase, Store } from "./purchases";

/** La tienda de Apple solo existe en la app instalada en un iPhone: ni en Expo Go, ni en Android, ni en la web. */
function load(): typeof Iap | null {
  if (Platform.OS !== "ios" || isRunningInExpoGo()) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- se carga solo donde existe
  try { return require("expo-iap") as typeof Iap; } catch { return null; }
}
let iap: typeof Iap | null | undefined;
const getIap = () => (iap === undefined ? (iap = load()) : iap);
export const hasStore = () => getIap() !== null;

let connection: Promise<unknown> | null = null;
/** Se conecta una vez. Si falla, la próxima vez lo vuelve a intentar. */
async function connected() {
  const store = getIap();
  if (!store) throw new Error("Aquí no hay tienda");
  connection ??= store.initConnection().catch((error: unknown) => { connection = null; throw error; });
  await connection;
  return store;
}

const SKUS = Object.values(PRODUCTS);
const ours = (list: Iap.Purchase[]) => list.filter((p) => SKUS.includes(p.productId));
/** Apple firma cada compra. Esa firma es lo que comprueba el servidor. */
const plain = (p: Iap.Purchase): Purchase => ({ signed: p.purchaseToken ?? "", pending: p.purchaseState === "pending", native: p });

export const appStore: Store = {
  buy: async (interval) => {
    const store = await connected();
    const result = await store.requestPurchase({ request: { apple: { sku: PRODUCTS[interval] } }, type: "subs" });
    return ours([result ?? []].flat()).map(plain);
  },
  owned: async () => ours(await (await connected()).getAvailablePurchases({ onlyIncludeActiveItemsIOS: true })).map(plain),
  /** Compras cobradas que la app todavía no ha dado por entregadas. */
  waiting: async () => ours(await (await connected()).getPendingTransactionsIOS()).map((p) => ({ ...plain(p), pending: false })),
  sync: async () => { await (await connected()).restorePurchases(); },
  finish: async (purchase) => { await (await connected()).finishTransaction({ purchase: purchase.native as Iap.Purchase, isConsumable: false }); },
  codeOf: (error) => (typeof error === "object" && error && "code" in error ? String(error.code) : ""),
};

export async function listen(onPurchase: (purchase: Purchase) => void) {
  const store = await connected();
  const subscription = store.purchaseUpdatedListener((p) => ours([p]).map(plain).forEach(onPurchase));
  return () => subscription.remove();
}

/** Los precios que cobra Apple en el país de cada persona. */
export async function readPrices(): Promise<Prices | null> {
  const list = (await (await connected()).fetchProducts({ skus: SKUS, type: "subs" })) ?? [];
  const find = (interval: Interval) => list.find((p) => p.id === PRODUCTS[interval]);
  const [month, year] = [find("month"), find("year")];
  if (!month?.price || !year?.price) return null;
  return { currency: month.currency, month: { text: month.displayPrice, amount: month.price }, year: { text: year.displayPrice, amount: year.price } };
}

/** Los ajustes de suscripción de Apple, sin salir de la app. Termina cuando la persona los cierra. */
export const openManage = async () => { await (await connected()).showManageSubscriptionsIOS(); };
