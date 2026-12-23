import { ChatWindow } from "@/components/codepilot/ChatWindow";
import { ThreadSidebar } from "@/components/codepilot/ThreadSidebar";
import { createThread, useThreads } from "@/hooks/use-threads";
import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { useState } from 'react';

export const Route = createFileRoute("/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "CodePilot — Sohbet" },
      {
        name: "description",
        content:
          "CodePilot ile sohbet ederek Python, C++, JavaScript ve daha fazlasında kod yazın.",
      },
      { property: "og:title", content: "CodePilot — Sohbet ve canlı proje" },
      { property: "og:description", content: "Görselden site üretin, kodu düzenleyin, hataları düzeltin ve sürümlere geri dönün." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatRoute,
});

function ChatRoute() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { threadId } = useParams({ from: "/chat/$threadId" });
  const navigate = useNavigate();
  const { threads, hydrated, upsertThread, deleteThread, getThread } =
    useThreads();

  if (!hydrated) {
    return <div className="min-h-screen bg-background" />;
  }

  let thread = getThread(threadId);
  if (!thread) {
    thread = { ...createThread(), id: threadId };
  }

  const handleDelete = (id: string) => {
    deleteThread(id);
    if (id === threadId) {
      const remaining = threads.filter((t) => t.id !== id);
      if (remaining.length > 0) {
        navigate({ to: "/chat/$threadId", params: { threadId: remaining[0].id } });
      } else {
        navigate({ to: "/" });
      }
    }
  };

  const handleNew = () => {
    setMenuOpen(false);
    const t = createThread(thread?.language ?? "python");
    upsertThread(t);
    navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
  };

  return (
    <div className="relative flex min-h-screen bg-background">
      <Button variant="ghost" size="icon-sm" aria-label="Sohbet menüsü" className="absolute left-2 top-2 z-10 min-[1101px]:hidden" onClick={() => setMenuOpen(true)}><Menu /></Button>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="p-0 [&_.thread-sidebar]:flex [&_.thread-sidebar]:w-full" onClick={event => { if (event.target instanceof Element && event.target.closest('a')) setMenuOpen(false); }}>
          <SheetTitle className="sr-only">Sohbetler</SheetTitle>
          <SheetDescription className="sr-only">CodePilot konuşmaları</SheetDescription>
          <ThreadSidebar mobile threads={threads} activeId={threadId} onNew={handleNew} onDelete={handleDelete} />
        </SheetContent>
      </Sheet>
      <ThreadSidebar
        threads={threads}
        activeId={threadId}
        onNew={handleNew}
        onDelete={handleDelete}
      />
      <ChatWindow key={thread.id} thread={thread} onUpdate={upsertThread} />
    </div>
  );
}