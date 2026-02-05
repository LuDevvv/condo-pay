DO $$ BEGIN
 CREATE TYPE "payment_method" AS ENUM('card', 'transfer', 'cash');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "payment_status" AS ENUM('pending', 'paid', 'overdue', 'cancelled');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "apartments" (
	"id" char(10) PRIMARY KEY NOT NULL,
	"block" varchar(10),
	"number" varchar(10) NOT NULL,
	"resident_name" varchar(255),
	"resident_email" varchar(255),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quota_id" uuid,
	"amount" integer NOT NULL,
	"method" "payment_method" NOT NULL,
	"external_transaction_id" varchar(255),
	"voucher_url" varchar,
	"voucher_uploaded_at" timestamp,
	"confirmed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "quotas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"apartment_id" char(10),
	"month" date NOT NULL,
	"amount" integer NOT NULL,
	"status" "payment_status" DEFAULT 'pending',
	"due_date" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "payments" ADD CONSTRAINT "payments_quota_id_quotas_id_fk" FOREIGN KEY ("quota_id") REFERENCES "quotas"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "quotas" ADD CONSTRAINT "quotas_apartment_id_apartments_id_fk" FOREIGN KEY ("apartment_id") REFERENCES "apartments"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
