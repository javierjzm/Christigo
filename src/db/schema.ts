import { sql } from "drizzle-orm";
import {
  boolean, doublePrecision, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import type { Answers } from "@/content/quiz";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();
const owner = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });

// --- Tablas de Better Auth ---

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: owner(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("session_user_idx").on(t.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: owner(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("account_user_idx").on(t.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

// --- Tablas de Christigo ---

export const profile = pgTable("profile", {
  userId: owner().primaryKey(),
  // Los temas y las respuestas pueden revelar creencias: solo se guardan si topicsConsentAt tiene fecha.
  topics: jsonb("topics").$type<string[]>().notNull().default([]),
  answers: jsonb("answers").$type<Answers>().notNull().default({}),
  /** Etapas añadidas al camino, en orden. Son historias y planes, nunca temas. */
  route: jsonb("route").$type<string[]>().notNull().default([]),
  topicsConsentAt: timestamp("topics_consent_at", { withTimezone: true }),
  aiConsentAt: timestamp("ai_consent_at", { withTimezone: true }),
  chatConsentAt: timestamp("chat_consent_at", { withTimezone: true }),
  memoryConsentAt: timestamp("memory_consent_at", { withTimezone: true }),
  timeZone: text("time_zone").notNull().default("Europe/Madrid"),
  reminderHour: integer("reminder_hour"),
  lastReminderDate: text("last_reminder_date"),
  createdAt: createdAt(),
});

export const reading = pgTable("reading", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: owner(),
  date: text("date").notNull(),
  kind: text("kind").$type<"daily" | "extra">().notNull(),
  ref: text("ref").notNull(),
  topic: text("topic").notNull(),
  reflection: text("reflection").notNull(),
  question: text("question").notNull(),
  source: text("source").$type<"ai" | "guide">().notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("reading_daily_unique").on(t.userId, t.date).where(sql`${t.kind} = 'daily'`),
  index("reading_user_date_idx").on(t.userId, t.date),
]);

export const favorite = pgTable("favorite", {
  userId: owner(),
  ref: text("ref").notNull(),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.userId, t.ref] })]);

export const planProgress = pgTable("plan_progress", {
  userId: owner(),
  planId: text("plan_id").notNull(),
  day: integer("day").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.planId, t.day] })]);

export const subscription = pgTable("subscription", {
  userId: owner().primaryKey(),
  provider: text("provider").$type<"stripe" | "demo" | "apple">().notNull(),
  interval: text("interval").$type<"month" | "year">().notNull(),
  status: text("status").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }).notNull(),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  /** Plan al que pasa en la próxima renovación, si lo ha cambiado. */
  nextInterval: text("next_interval").$type<"month" | "year">(),
  /** Identifica la suscripción de Apple. Se repite: quien la paga puede usarla en varias cuentas. */
  appleOriginalId: text("apple_original_id"),
  appleEnvironment: text("apple_environment").$type<"Production" | "Sandbox">(),
  linkedAt: timestamp("linked_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: updatedAt(),
}, (t) => [index("subscription_apple_idx").on(t.appleOriginalId)]);

export const pushSubscription = pgTable("push_subscription", {
  endpoint: text("endpoint").primaryKey(),
  userId: owner(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: createdAt(),
}, (t) => [index("push_user_idx").on(t.userId)]);

export const conversation = pgTable("conversation", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: owner(),
  title: text("title").notNull(),
  // Primer pasaje sobre el que se preguntó, si lo hay.
  ref: text("ref"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("conversation_user_idx").on(t.userId, t.updatedAt)]);

export const message = pgTable("message", {
  id: uuid("id").primaryKey().defaultRandom(),
  // Orden de llegada: dos mensajes de la misma transacción comparten fecha.
  position: serial("position").notNull(),
  conversationId: uuid("conversation_id").notNull().references(() => conversation.id, { onDelete: "cascade" }),
  role: text("role").$type<"user" | "assistant">().notNull(),
  content: text("content").notNull(),
  // Pasaje sobre el que se pregunta, si lo hay.
  ref: text("ref"),
  createdAt: createdAt(),
}, (t) => [index("message_conversation_idx").on(t.conversationId, t.position)]);

// Aparte de los mensajes, para que borrar una conversación no reinicie el límite del día.
export const chatUsage = pgTable("chat_usage", {
  userId: owner(),
  date: text("date").notNull(),
  messages: integer("messages").notNull().default(0),
  /** Veces que se han preparado lecturas a medida. */
  prepared: integer("prepared").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.userId, t.date] })]);

/** Frases cortas que la IA recuerda entre conversaciones. Solo existen si memoryConsentAt tiene fecha. */
export const memory = pgTable("memory", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: owner(),
  text: text("text").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("memory_user_idx").on(t.userId, t.createdAt)]);

export type PreparedDay = { ref: string; title: string; reason: string };

/** Lecturas a medida. Lo que la persona contó para pedirlas no se guarda. */
export const prepared = pgTable("prepared", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: owner(),
  title: text("title").notNull(),
  days: jsonb("days").$type<PreparedDay[]>().notNull(),
  /** Días leídos, contando desde 1. */
  done: jsonb("done").$type<number[]>().notNull().default([]),
  createdAt: createdAt(),
}, (t) => [index("prepared_user_idx").on(t.userId, t.createdAt)]);

export type SpendKind = "chat" | "memory" | "prepare" | "note";

/** Gasto de IA por día, sin ningún texto: para comprobar que la suscripción lo cubre. */
export const aiSpend = pgTable("ai_spend", {
  userId: owner(),
  date: text("date").notNull(),
  kind: text("kind").$type<SpendKind>().notNull(),
  requests: integer("requests").notNull().default(0),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  /** Créditos de OpenRouter, que equivalen a dólares. */
  cost: doublePrecision("cost").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.userId, t.date, t.kind] })]);

export const aiReport = pgTable("ai_report", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: owner(),
  content: text("content").notNull(),
  reason: text("reason").notNull(),
  createdAt: createdAt(),
});
