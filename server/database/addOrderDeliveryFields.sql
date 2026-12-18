ALTER TABLE "orders"
  ADD COLUMN IF NOT EXISTS "delivery_address" JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS "payment_method" VARCHAR(30) NOT NULL DEFAULT 'mock';
