DROP POLICY IF EXISTS "Herkes snippet okuyabilir" ON public.snippets;
DROP POLICY IF EXISTS "Herkes snippet yayinlayabilir" ON public.snippets;
REVOKE SELECT, INSERT ON TABLE public.snippets FROM PUBLIC, anon, authenticated;
ALTER TABLE public.snippets ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.get_shared_snippet(p_slug text)
RETURNS TABLE (id uuid, slug text, title text, language text, code text, views integer, created_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT s.id, s.slug, s.title, s.language, s.code, s.views, s.created_at
  FROM public.snippets AS s
  WHERE s.slug = p_slug AND p_slug ~ '^[a-z0-9]{8}$'
  LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.get_shared_snippet(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_snippet(text) TO anon, authenticated, service_role;
