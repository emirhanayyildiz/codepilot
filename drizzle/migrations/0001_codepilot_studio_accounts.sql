CREATE TABLE IF NOT EXISTS "accounts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "provider" text NOT NULL,
  "provider_account_id" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "accounts_provider_provider_account_id_unique" UNIQUE("provider", "provider_account_id")
);

CREATE TABLE IF NOT EXISTS "snippets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "html" text DEFAULT '' NOT NULL,
  "css" text DEFAULT '' NOT NULL,
  "javascript" text DEFAULT '' NOT NULL,
  "is_public" boolean DEFAULT false NOT NULL,
  "share_slug" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "snippets_share_slug_unique" UNIQUE("share_slug")
);

ALTER TABLE "accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "snippets" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own accounts"
ON "accounts" FOR SELECT
USING (auth.uid() = "user_id");

CREATE POLICY "Users can insert their own accounts"
ON "accounts" FOR INSERT
WITH CHECK (auth.uid() = "user_id");

CREATE POLICY "Users can delete their own accounts"
ON "accounts" FOR DELETE
USING (auth.uid() = "user_id");

CREATE POLICY "Users can view their own snippets"
ON "snippets" FOR SELECT
USING (auth.uid() = "user_id" OR "is_public" = true);

CREATE POLICY "Users can create their own snippets"
ON "snippets" FOR INSERT
WITH CHECK (auth.uid() = "user_id");

CREATE POLICY "Users can update their own snippets"
ON "snippets" FOR UPDATE
USING (auth.uid() = "user_id")
WITH CHECK (auth.uid() = "user_id");

CREATE POLICY "Users can delete their own snippets"
ON "snippets" FOR DELETE
USING (auth.uid() = "user_id");
