import { createThread, useThreads } from "@/hooks/use-threads";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gökradar Ar-Ge | CodePilot — Yapay zekâ ile kod" },
      {
        name: "description",
        content:
          "Gökradar Ar-Ge CodePilot: Emirhan Ayyıldız tarafından geliştirilen, yapay zekâ ile kod üretme, canlı önizleme ve hata düzeltme uygulaması.",
      },
      { property: "og:title", content: "Gökradar Ar-Ge | CodePilot" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        property: "og:description",
        content:
          "Gökradar Ar-Ge CodePilot ile kod üretin, projeleri önizleyin ve hataları düzeltin.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const { threads, hydrated, upsertThread } = useThreads();

  useEffect(() => {
    if (!hydrated) return;
    if (threads.length > 0) {
      navigate({
        to: "/chat/$threadId",
        params: { threadId: threads[0].id },
        replace: true,
      });
      return;
    }
    const t = createThread("python");
    upsertThread(t);
    navigate({
      to: "/chat/$threadId",
      params: { threadId: t.id },
      replace: true,
    });
  }, [hydrated, threads, navigate, upsertThread]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-sm text-muted-foreground">CodePilot başlatılıyor…</div>
    </div>
  );
}