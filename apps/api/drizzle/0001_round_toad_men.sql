ALTER TYPE "space_kind" ADD VALUE 'unit';--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "floor_level" integer;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "unit_code" text;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "tenant_name" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "is_platform_admin" boolean DEFAULT false NOT NULL;