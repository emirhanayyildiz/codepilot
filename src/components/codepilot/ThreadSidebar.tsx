import { Link, useRouterState } from "@tanstack/react-router";
import { Plus, Trash2, MessageSquareCode } from "lucide-react";
import logo from "@/assets/codepilot-logo.png";
import type { Thread } from "@/hooks/use-threads";
import { cn } from "@/lib/utils";
import { APP_ATTRIBUTION } from "@/lib/identity";
import { Button } from '@/components/ui/button';

type Props = {
  threads: Thread[];
  activeId?: string;
  onNew: () => void;
  onDelete: (id: string) => void;
  mobile?: boolean;
};

export function ThreadSidebar({ threads, activeId, onNew, onDelete, mobile = false }: Props) {
  return (
    <aside className={cn("thread-sidebar flex h-dvh shrink-0 flex-col border-r border-border/40 bg-sidebar", mobile && "flex! w-full!")}>
      <div className="flex items-center gap-3 px-5 py-5">
        <img
          src={logo}
          alt="CodePilot"
          width={36}
          height={36}
          className="rounded-md"
        />
        <div>
          <div className="font-display text-lg leading-none tracking-tight text-foreground">
            CodePilot
          </div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            AI code copilot
          </div>
        </div>
      </div>

      <div className="px-3">
        <Button
          onClick={onNew}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-3 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition hover:shadow-glow-lg"
        >
          <Plus className="h-4 w-4" />
          Yeni sohbet
        </Button>
      </div>

      <div className="mt-6 px-5 pb-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        Konuşmalar
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {threads.length === 0 ? (
          <div className="px-3 py-6 text-xs text-muted-foreground">
            Henüz konuşma yok.
          </div>
        ) : (
          <ul className="space-y-1">
            {threads.map((t) => {
              const active = t.id === activeId;
              return (
                <li key={t.id} className="group/item relative">
                  <Link
                    to="/chat/$threadId"
                    params={{ threadId: t.id }}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-2 pr-9 text-sm transition",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <MessageSquareCode className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    <span className="truncate">{t.title}</span>
                  </Link>
                  <Button variant="ghost" size="icon-sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (confirm("Bu konuşma silinsin mi?")) onDelete(t.id);
                    }}
                    aria-label="Sil"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground opacity-100 transition hover:bg-destructive/10 hover:text-destructive min-[1101px]:opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-border/40 px-5 py-3 text-[11px] text-muted-foreground">
        {APP_ATTRIBUTION} · sohbetler bu tarayıcıda saklanır
      </div>
    </aside>
  );
}