ALTER TABLE "message" ADD COLUMN "ref" text;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "answers" jsonb DEFAULT '{}'::jsonb NOT NULL;