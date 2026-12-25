ALTER TABLE "subscription" ADD COLUMN "next_interval" text;--> statement-breakpoint
ALTER TABLE "subscription" ADD COLUMN "apple_original_id" text;--> statement-breakpoint
ALTER TABLE "subscription" ADD COLUMN "apple_environment" text;--> statement-breakpoint
ALTER TABLE "subscription" ADD COLUMN "linked_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
CREATE INDEX "subscription_apple_idx" ON "subscription" USING btree ("apple_original_id");