import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { debateById } from "@/data/debates";
import { questionById } from "@/data/questions";
import { TALKS } from "@/data/talks";
import { chatStream } from "./chat-stream";
import { stepByKey } from "./steps";
import { fetchConversation, useMe, type Conversation, type Me } from "./queries";
import { useReader } from "./reader";
import { ServerError } from "./server";
import { useSession } from "./session";

export type Item = { key: string } & (
  | { kind: "me"; text: string; quote?: string }
  | { kind: "answer"; content: string }
  /** Respuesta escrita por Christigo: una pregunta frecuente o una de las difíciles. */
  | { kind: "prepared"; id: string }
  /** Pregunta de un paso, con respuesta escrita: su clave y cuál de ellas. */
  | { kind: "step"; step: string; n: number }
  /** Lo que ha anotado para otros días tras una respuesta. */
  | { kind: "noted"; text: string }
);
/** Por qué la última pregunta sigue sin respuesta. */
export type Blocked = { text: string; quote?: string; about?: string; reason: "premium" | "consent" | "off" | "limit" | "error"; error?: unknown };
type Status = "idle" | "loading" | "thinking" | "writing";

type Talk = {
  items: Item[];
  status: Status;
  blocked: Blocked | null;
  /** Fallo al abrir una conversación guardada. */
  failure: { id: string; error: unknown } | null;
  /** Paso del que se habla, como "jonas/1". */
  topic: string | null;
  /** Pasaje sobre el que se va a preguntar. */
  quote: string | null;
  setQuote: (ref: string | null) => void;
  ask: (text: string, quote?: string) => void;
  retry: () => void;
  askPrepared: (id: string) => void;
  /** Empieza a hablar de un paso. Si ya se hablaba de él, sigue donde estaba. */
  begin: (step: string) => void;
  askStep: (step: string, n: number) => void;
  stop: () => void;
  reset: () => void;
  open: (id: string) => void;
  /** Vacía la conversación en curso si es esta. */
  forget: (id: string) => void;
};
const Context = createContext<Talk | null>(null);

/** Un mensaje guardado, como se enseña en la conversación. */
export const toItem = (m: Conversation["messages"][number]): Item => m.role === "user"
  ? { key: m.id, kind: "me", text: m.content, quote: m.ref ?? undefined } : { key: m.id, kind: "answer", content: m.content };

let count = 0;
const newKey = () => `t${++count}`;

/** La conversación en curso. Vive fuera de las pantallas para poder preguntar desde una historia. */
export function TalkProvider({ children }: { children: ReactNode }) {
  const queries = useQueryClient();
  const { signedIn } = useSession();
  const me = useMe().data;
  const reader = useReader();
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [blocked, setBlocked] = useState<Blocked | null>(null);
  const [failure, setFailure] = useState<Talk["failure"]>(null);
  const [quote, setQuote] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const conversation = useRef<string | undefined>(undefined);
  const running = useRef<AbortController | null>(null);
  const pause = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Cambia al empezar de cero, para que lo que estaba en marcha no escriba en la nueva. */
  const session = useRef(0);

  const reset = useCallback(() => {
    session.current++;
    running.current?.abort();
    running.current = null;
    clearTimeout(pause.current);
    conversation.current = undefined;
    setItems([]);
    setStatus("idle");
    setBlocked(null);
    setFailure(null);
    setQuote(null);
    setTopic(null);
  }, []);

  // Al cerrar la sesión no queda nada de lo hablado.
  const was = useRef(signedIn);
  useEffect(() => {
    if (was.current && !signedIn) reset();
    was.current = signedIn;
  }, [signedIn, reset]);
  useEffect(() => () => { running.current?.abort(); clearTimeout(pause.current); }, []);

  const answers = reader.source === "today" ? reader.answers : undefined;
  const send = useCallback(async (text: string, ref?: string, about?: string) => {
    const known = queries.getQueryData<Me>(["me"]) ?? me;
    const reason = !known?.premium ? "premium" : !known.ai ? "off" : !known.profile?.chatConsent ? "consent" : null;
    if (reason) return setBlocked({ text, quote: ref, about, reason });
    const mine = session.current;
    const alive = () => mine === session.current;
    const controller = new AbortController();
    running.current = controller;
    setBlocked(null);
    setStatus("thinking");
    const key = newKey();
    let answer = "";
    let finished = false;
    let started = conversation.current;
    const refresh = () => {
      void queries.invalidateQueries({ queryKey: ["me"] });
      void queries.invalidateQueries({ queryKey: ["conversations"] });
    };
    /** Con la respuesta entera ya se puede seguir preguntando, aunque el servidor aún decida si recuerda algo. */
    const settle = () => {
      if (finished) conversation.current = started;
      if (running.current !== controller) return;
      running.current = null;
      setStatus("idle");
      refresh();
    };
    try {
      for await (const event of chatStream({ text, conversationId: conversation.current, ref, about, answers }, controller.signal)) {
        if (!alive()) return;
        if (event.type === "error") throw new ServerError(event.code);
        if (event.type === "start") started = event.conversationId;
        else if (event.type === "done") { finished = true; settle(); }
        else if (event.type === "memory") {
          const noted: Item = { key: newKey(), kind: "noted", text: event.text };
          setItems((list) => list.flatMap((i) => (i.key === key ? [i, noted] : i)));
          void queries.invalidateQueries({ queryKey: ["memories"] });
        }
        else {
          if (!answer) setStatus("writing");
          answer += event.text;
          setItems((list) => {
            const reply: Item = { key, kind: "answer", content: answer };
            return list.at(-1)?.key === key ? [...list.slice(0, -1), reply] : [...list, reply];
          });
        }
      }
      if (!finished) throw new ServerError("unavailable");
    } catch (error) {
      if (!alive() || finished) return;
      if (answer && !(error instanceof ServerError)) {
        // Detenida o sin red a mitad: el servidor guarda la parte recibida. Se le da un momento.
        await new Promise((done) => setTimeout(done, 500));
        if (!alive()) return;
        finished = true;
      } else {
        // El servidor no ha guardado nada: la pregunta queda a la espera de reintentar.
        setItems((list) => list.filter((i) => i.key !== key));
        const code = (["limit", "premium", "consent"] as const).find((c) => error instanceof ServerError && error.code === c);
        setBlocked({ text, quote: ref, about, reason: code ?? "error", error: controller.signal.aborted ? undefined : error });
      }
    }
    settle();
  }, [answers, me, queries]);

  /** Una pregunta sin responder se retira al hacer otra. */
  const settled = (list: Item[]) => (blocked && list.at(-1)?.kind === "me" ? list.slice(0, -1) : list);
  const later = (item: Item) => {
    const mine = session.current;
    setBlocked(null);
    setStatus("thinking");
    pause.current = setTimeout(() => {
      if (mine !== session.current) return;
      setItems((list) => [...list, item]);
      setStatus("idle");
    }, 550);
  };
  const busy = status !== "idle";
  const push = (text: string, about?: string) => setItems((list) => [...settled(list), { key: newKey(), kind: "me", text, quote: about }]);

  const ask = (raw: string, about?: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    // Lo escrito por Christigo no pasa por la IA: se le dice qué se acaba de leer o de qué pasaje se habla.
    const last = items.findLast((i) => i.kind !== "noted");
    const shown = about ?? quote ?? undefined;
    const context = shown ?? (last?.kind !== "answer" && last?.kind !== "prepared" && topic ? stepByKey(topic)?.ref : undefined);
    setQuote(null);
    push(text, shown);
    void send(text, context, last?.kind === "prepared" ? last.id : undefined);
  };

  const talk: Talk = {
    items, status, blocked, failure, topic, quote, setQuote, ask, reset,
    retry: () => { if (blocked && !busy) void send(blocked.text, blocked.quote, blocked.about); },
    begin: (step) => { if (step !== topic) { reset(); setTopic(step); } },
    askPrepared: (id) => {
      const question = debateById(id) ?? questionById(id);
      if (!question || busy) return;
      push(question.text);
      later({ key: newKey(), kind: "prepared", id });
    },
    askStep: (step, n) => {
      const line = TALKS[step]?.[n];
      if (!line || busy) return;
      setTopic(step);
      push(line.q);
      later({ key: newKey(), kind: "step", step, n });
    },
    forget: (id) => { if (conversation.current === id) reset(); },
    stop: () => running.current?.abort(),
    open: (id) => {
      reset();
      const mine = session.current;
      setStatus("loading");
      fetchConversation(id)
        .then((found) => {
          if (mine !== session.current) return;
          conversation.current = id;
          setItems(found.messages.map(toItem));
        })
        .catch((error: unknown) => { if (mine === session.current) setFailure({ id, error }); })
        .finally(() => { if (mine === session.current) setStatus("idle"); });
    },
  };
  return <Context value={talk}>{children}</Context>;
}

export function useTalk() {
  const talk = use(Context);
  if (!talk) throw new Error("Falta TalkProvider");
  return talk;
}
