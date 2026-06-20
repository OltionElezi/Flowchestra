ALTER TABLE "task" ADD COLUMN "target_qty" integer;--> statement-breakpoint
ALTER TABLE "task" ADD COLUMN "done_qty" integer DEFAULT 0 NOT NULL;