import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
const sql = readFileSync(new URL('../drizzle/migrations/0000_restrict_snippet_access_to_shared_links.sql', import.meta.url), 'utf8');
const sharedPage = readFileSync(new URL('../src/routes/p.$slug.tsx', import.meta.url), 'utf8');
test('anonymous and signed-in callers cannot list or upload snippet rows', () => {
  expect(sql).toContain('REVOKE SELECT, INSERT ON TABLE public.snippets FROM PUBLIC, anon, authenticated');
  expect(sql).toContain('DROP POLICY IF EXISTS "Herkes snippet okuyabilir"');
  expect(sql).toContain('DROP POLICY IF EXISTS "Herkes snippet yayinlayabilir"');
});
test('shared-link lookup returns only the exact valid slug and fixes its search path', () => {
  expect(sql).toContain("WHERE s.slug = p_slug AND p_slug ~ '^[a-z0-9]{8}$'");
  expect(sql).toContain('LIMIT 1');
  expect(sql).toContain("SET search_path = ''");
  expect(sql).toContain('REVOKE ALL ON FUNCTION public.get_shared_snippet(text) FROM PUBLIC');
});
test('legacy shared snippets are read-only and never execute active HTML', () => {
  expect(sharedPage).toContain('runnable={false}');
  expect(sharedPage).not.toContain('incrementSnippetViews');
});