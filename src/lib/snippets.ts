import { supabase } from "@/integrations/supabase/client";

export type Snippet = {
  id: string;
  slug: string;
  title: string;
  language: string;
  code: string;
  views: number;
  created_at: string;
};

export async function publishSnippet(input: {
  title: string;
  language: string;
  code: string;
}): Promise<Snippet> {
  throw new Error("Yeni kod yükleme kapalı. Mevcut paylaşım linkleri çalışmaya devam eder.");
}

export async function getSnippetBySlug(slug: string): Promise<Snippet | null> {
  if (!/^[a-z0-9]{8}$/.test(slug)) return null;
  const { data, error } = await supabase.rpc("get_shared_snippet", { p_slug: slug });
  if (error) throw new Error("Paylaşılan kod şu anda yüklenemiyor.");
  return data?.[0] ?? null;
}

export function shareUrlFor(slug: string): string {
  if (typeof window === "undefined") return `/p/${slug}`;
  return `${window.location.origin}/p/${slug}`;
}

/** Görsel: projeadi.codepilot.app (gerçek subdomain DNS değil, kozmetik gösterim) */
export function prettyShareLabel(slug: string): string {
  return `${slug}.codepilot.app`;
}