import { CodeBlock } from "@/components/codepilot/CodeBlock";
import {
  getSnippetBySlug,
  prettyShareLabel,
  type Snippet,
} from "@/lib/snippets";
import { Link, createFileRoute, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Eye, Sparkles } from "lucide-react";

export const Route = createFileRoute("/p/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `Snippet · ${params.slug} — CodePilot` },
      {
        name: "description",
        content: "CodePilot ile yayınlanmış kod parçası.",
      },
      { property: "og:title", content: `Snippet · ${params.slug} — CodePilot` },
      { property: "og:description", content: "CodePilot ile oluşturulmuş paylaşılan kod parçasını inceleyin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SnippetPage,
  errorComponent: ({ error }) => (
    <div className="flex min-h-screen items-center justify-center p-6 text-center text-sm text-destructive">
      Snippet yüklenemedi: {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center p-6 text-sm text-muted-foreground">
      Snippet bulunamadı.
    </div>
  ),
});

function SnippetPage() {
  const { slug } = useParams({ from: "/p/$slug" });
  const { data, isLoading, error } = useQuery({
    queryKey: ["snippet", slug],
    queryFn: () => getSnippetBySlug(slug),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Yükleniyor…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-sm text-destructive">
        {(error as Error).message}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        Bu snippet mevcut değil.
      </div>
    );
  }

  return <SnippetView snippet={data} />;
}

function SnippetView({ snippet }: { snippet: Snippet }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/60 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-primary to-accent">
              <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-display text-sm font-semibold tracking-tight text-foreground">
              CodePilot
            </span>
          </Link>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="h-3 w-3" /> {snippet.views}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          {snippet.title}
        </h1>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {prettyShareLabel(snippet.slug)} · {snippet.language}
        </p>

        <div className="mt-6">
          <CodeBlock
            index={0}
            block={{ lang: snippet.language, code: snippet.code }}
            runnable={false}
          />
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-card/40 px-4 py-2 text-sm text-foreground transition hover:border-accent/60 hover:shadow-glow"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            CodePilot'ta kendi kodunu yaz
          </Link>
        </div>
      </main>
    </div>
  );
}