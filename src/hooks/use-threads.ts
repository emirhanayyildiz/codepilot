import type { UIMessage } from "ai";
import type { ProjectState } from "@/lib/project";
import { parseStoredThreads } from '@/lib/thread-storage';
import { useCallback, useEffect, useState } from "react";

export type Language =
  | "python"
  | "c++"
  | "html"
  | "css"
  | "javascript"
  | "java"
  | "sql"
  | "typescript" | "go" | "rust" | "php" | "ruby" | "csharp" | "kotlin";

export const LANGUAGES: { value: Language; label: string; icon: string }[] = [
  { value: "python", label: "Python", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" },
  { value: "c++", label: "C++", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" },
  { value: "html", label: "HTML", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" },
  { value: "css", label: "CSS", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" },
  { value: "javascript", label: "JavaScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" },
  { value: "java", label: "Java", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" },
  { value: "sql", label: "SQL", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg" },
  ...([
    ["typescript", "TypeScript"], ["go", "Go"], ["rust", "Rust"], ["php", "PHP"],
    ["ruby", "Ruby"], ["csharp", "C#"], ["kotlin", "Kotlin"],
  ] as const).map(([value, label]) => ({ value, label, icon: `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${value}/${value}-original.svg` })),
];

export type Thread = {
  id: string;
  title: string;
  language: Language;
  messages: UIMessage[];
  updatedAt: number;
  project?: ProjectState;
};

const STORAGE_KEY = "codepilot.threads.v1";

function readThreads(): Thread[] {
  if (typeof window === "undefined") return [];
  try {
    return parseStoredThreads(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

function writeThreads(threads: Thread[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch {
    // Keep the in-memory project intact if browser storage is full.
    import("sonner").then(({ toast }) => toast.error("Tarayıcı depolaması dolu. Projeni ZIP indirerek sakla; son değişiklikler kaydedilemedi."));
  }
}

function newId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

export function createThread(language: Language = "python"): Thread {
  return {
    id: newId(),
    title: "Yeni sohbet",
    language,
    messages: [],
    updatedAt: Date.now(),
  };
}

export function useThreads() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setThreads(readThreads());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeThreads(threads);
  }, [threads, hydrated]);

  const upsertThread = useCallback((thread: Thread) => {
    setThreads((prev) => {
      const exists = prev.some((t) => t.id === thread.id);
      const next = exists
        ? prev.map((t) => (t.id === thread.id ? thread : t))
        : [thread, ...prev];
      return next.sort((a, b) => b.updatedAt - a.updatedAt);
    });
  }, []);

  const deleteThread = useCallback((id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getThread = useCallback(
    (id: string) => threads.find((t) => t.id === id),
    [threads]
  );

  return { threads, hydrated, upsertThread, deleteThread, getThread };
}