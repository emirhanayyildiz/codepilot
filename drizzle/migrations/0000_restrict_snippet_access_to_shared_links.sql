ALTER TABLE "snippets" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view snippets" ON "snippets";
DROP POLICY IF EXISTS "Anyone can read snippets" ON "snippets";

CREATE POLICY "Anyone can view shared snippets"
ON "snippets"
FOR SELECT
USING ("is_public" = true);
