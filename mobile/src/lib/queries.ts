import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCalendars } from "expo-localization";
import { z } from "zod";
import { readAnswers, type Answers } from "@/data/quiz";
import { useSession } from "./session";
import { api, request } from "./server";
import type { Tailored } from "./tailored";

/** Una opción que esta versión de la app no conoce se ignora. */
const Answered = z.unknown().transform((value) => readAnswers(value).answers);
const Me = z.object({
  name: z.string(),
  email: z.string(),
  /** Compró sin crear cuenta: no tiene correo ni contraseña. */
  guest: z.boolean().default(false),
  confirmEmail: z.boolean().default(false),
  profile: z.object({ topics: z.array(z.string()), answers: Answered, route: z.array(z.string()), aiConsent: z.boolean(), chatConsent: z.boolean(), memoryConsent: z.boolean() }).nullable(),
  premium: z.boolean(),
  subscription: z.object({
    provider: z.string(), interval: z.enum(["month", "year"]), endsAt: z.string(), cancelled: z.boolean(),
    /** Plan al que pasa en la próxima renovación. */
    next: z.enum(["month", "year"]).nullable().default(null),
  }).nullable(),
  ai: z.boolean(),
  messagesLeft: z.number(),
  preparationsLeft: z.number(),
});
const Conversations = z.array(z.object({
  id: z.string(), title: z.string(), ref: z.string().nullable(), updatedAt: z.string(),
}));
const Conversation = z.object({
  id: z.string(), title: z.string(), ref: z.string().nullable(),
  messages: z.array(z.object({ id: z.string(), role: z.enum(["user", "assistant"]), content: z.string(), ref: z.string().nullable().default(null) })),
});
const Memories = z.array(z.object({ id: z.string(), text: z.string() }));
const TailoredSet = z.object({
  id: z.string(), title: z.string(), done: z.array(z.number()),
  days: z.array(z.object({ ref: z.string(), title: z.string(), reason: z.string() })),
});
const Preparation = z.discriminatedUnion("type", [z.object({ type: z.literal("ready"), set: TailoredSet }), z.object({ type: z.literal("help") })]);
const Favorites = z.array(z.string());
const PlanDays = z.record(z.string(), z.array(z.number()));

export type Me = z.infer<typeof Me>;
export type Conversation = z.infer<typeof Conversation>;
export type Memory = z.infer<typeof Memories>[number];

/** Consulta de datos de la cuenta. Sin sesión no se pide nada. */
function useAccount<T>(key: string, schema: z.ZodType<T>, enabled = true) {
  const { signedIn } = useSession();
  return useQuery({ queryKey: [key], queryFn: () => api(schema, "GET", key), enabled: signedIn && enabled });
}
export const useMe = () => useAccount("me", Me);
/** Leer y el viaje son de todos. Con Premium hay además explicación e IA. */
export const usePremium = () => useMe().data?.premium ?? false;
/** El plan que tuvo quien ya no tiene Premium. */
export const useEnded = () => {
  const me = useMe().data;
  return me && !me.premium ? me.subscription : null;
};
export const useFavorites = () => useAccount("favorites", Favorites, useMe().data?.profile != null);
export const usePlanDays = () => useAccount("plans", PlanDays, useMe().data?.profile != null);
export const useConversations = (enabled: boolean) => useAccount("conversations", Conversations, enabled);
export const fetchConversation = (id: string) => api(Conversation, "GET", `conversations/${id}`);

/** Para releer una conversación. Al empezar por "conversations" no se copia al teléfono. */
export const useConversation = (id: string) => useQuery({ queryKey: ["conversations", id], queryFn: () => fetchConversation(id), enabled: id !== "" });

export const useMemories = () => useAccount("memories", Memories, useMe().data?.profile?.memoryConsent ?? false);
/** Lecturas a medida. Lo ya preparado se conserva al terminar Premium. */
export const useTailored = () => useAccount("prepared", z.array(TailoredSet), useMe().data?.profile?.chatConsent ?? false);

/** Mutación que actualiza la caché con la respuesta y refresca lo que depende de ella. */
function useSend<Input, Output>(send: (input: Input) => Promise<Output>, key: string | null, refresh: string[]) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: async (data) => {
      if (key) queries.setQueryData([key], data);
      await Promise.all(refresh.map((name) => queries.invalidateQueries({ queryKey: [name] })));
    },
  });
}
const Done = z.unknown();

export function useSaveFavorite() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: { ref: string; saved: boolean }) => api(Favorites, "PUT", "favorites", input),
    // El marcador responde al instante y vuelve atrás si el servidor falla.
    onMutate: async ({ ref, saved }) => {
      await queries.cancelQueries({ queryKey: ["favorites"] });
      const before = queries.getQueryData<string[]>(["favorites"]);
      queries.setQueryData<string[]>(["favorites"], (list = []) => saved ? [ref, ...list.filter((x) => x !== ref)] : list.filter((x) => x !== ref));
      return { before };
    },
    onError: (_error, _input, context) => queries.setQueryData(["favorites"], context?.before),
    onSettled: () => queries.invalidateQueries({ queryKey: ["favorites"] }),
  });
}

export const useSavePlanDay = () =>
  useSend((input: { plan: string; day: number; done: boolean }) => api(PlanDays, "PUT", "plans", input), "plans", []);

/** Etapas elegidas por la persona, en orden. */
export function useSaveRoute() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (stages: string[]) => api(z.array(z.string()), "PUT", "route", { stages }),
    onSuccess: (route) => queries.setQueryData<Me>(["me"], (me) => me?.profile ? { ...me, profile: { ...me.profile, route } } : me),
  });
}

export const useSavePreferences = () =>
  useSend((input: { topics: string[]; answers?: Answers; topicsConsent: boolean; aiConsent: boolean }) =>
    api(Done, "PUT", "preferences", { ...input, timeZone: getCalendars()[0]?.timeZone ?? undefined }), null, ["me"]);

export function useChatConsent() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (consent: boolean) => api(Done, "PUT", "chat-consent", { consent }),
    onSuccess: async (_data, consent) => {
      // Lo que sale de las conversaciones se borra con ellas.
      if (!consent) for (const key of ["conversations", "memories", "prepared"]) queries.removeQueries({ queryKey: [key] });
      await queries.invalidateQueries({ queryKey: ["me"] });
    },
  });
}
export function useMemoryConsent() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (consent: boolean) => api(Done, "PUT", "memory-consent", { consent }),
    onSuccess: async () => {
      queries.removeQueries({ queryKey: ["memories"] });
      await queries.invalidateQueries({ queryKey: ["me"] });
    },
  });
}
export const useEditMemory = () =>
  useSend(({ id, text }: { id: string; text: string }) => api(Done, "PUT", `memories/${id}`, { text }), null, ["memories"]);
export const useDeleteMemory = () => useSend((id: string) => api(Done, "DELETE", `memories/${id}`), null, ["memories"]);

export function usePrepare() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: { text: string; days: number }) => api(Preparation, "POST", "prepared", input),
    onSuccess: (result) => {
      if (result.type === "ready") queries.setQueryData<Tailored[]>(["prepared"], (list = []) => [result.set, ...list]);
    },
    onSettled: () => queries.invalidateQueries({ queryKey: ["me"] }),
  });
}
/** Anota un día leído. Se ve al momento; si el servidor falla, al refrescar vuelve a su sitio. */
export function useFinishTailored() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: ({ id, day }: { id: string; day: number }) => api(Done, "PUT", `prepared/${id}`, { day }),
    retry: 2,
    onMutate: ({ id, day }) => {
      queries.setQueryData<Tailored[]>(["prepared"], (list) => list?.map((s) => (s.id === id && !s.done.includes(day) ? { ...s, done: [...s.done, day] } : s)));
    },
    onSettled: () => queries.invalidateQueries({ queryKey: ["prepared"] }),
  });
}
export const useDeleteTailored = () => useSend((id: string) => api(Done, "DELETE", `prepared/${id}`), null, ["prepared"]);
export const useDeleteConversation = () =>
  useSend((id: string) => api(Done, "DELETE", `conversations/${id}`), null, ["conversations"]);
export const useConfirmEmail = () =>
  useMutation({ mutationFn: (email: string) => request("/api/auth/send-verification-email", { method: "POST", body: { email } }) });
export const useReport = () =>
  useSend((input: { content: string; reason: string }) => api(Done, "POST", "reports", input), null, []);

/** Solo para el pago simulado: lo que se paga en Apple se cancela en Apple. */
export const useCancelSubscription = () =>
  useSend((cancel: boolean) => api(Done, "POST", `subscription/${cancel ? "cancel" : "resume"}`), null, ["me"]);
