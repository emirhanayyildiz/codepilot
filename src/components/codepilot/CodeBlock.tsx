import { useState } from "react";

type CodeBlockProps = {
  index: number;
  block: { lang: string; code: string };
  runnable?: boolean;
};

export function CodeBlock({ index, block }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border/60 bg-card">
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
        <span className="font-mono text-xs text-muted-foreground">
          {block.lang || "text"} · #{index + 1}
        </span>
        <button
          type="button"
          onClick={copyCode}
          className="rounded-md border border-border/60 px-3 py-1.5 text-xs text-foreground transition hover:bg-accent/10"
          aria-label="Kodu kopyala"
        >
          {copied ? "Kopyalandı" : "Kopyala"}
        </button>
      </div>
      <pre className="max-h-[70vh] overflow-auto p-4 text-sm leading-6">
        <code className="font-mono whitespace-pre">{block.code}</code>
      </pre>
    </section>
  );
}
