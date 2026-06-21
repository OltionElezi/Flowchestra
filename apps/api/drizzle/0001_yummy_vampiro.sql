ALTER TABLE "space" ADD COLUMN "pos_x" integer;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "pos_z" integer;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "size_w" integer DEFAULT 2;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "size_d" integer DEFAULT 2;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "rotation" integer DEFAULT 0;