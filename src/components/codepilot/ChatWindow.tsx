"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import JSZip from "jszip";
import {
  ArrowDownToLine, Check, ChevronDown, Code2, Copy, Eye, FilePlus2,
  Files, LoaderCircle, Monitor, Play, Plus, Send, Square,
  Terminal, Undo2, WandSparkles, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LanguageSelector } from "@/components/codepilot/LanguageSelector";
import { PublishDialog } from "@/components/codepilot/PublishDialog";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import type { Thread, Language } from "@/hooks/use-threads";
import {
  buildProjectPreview, hasIncompleteProjectBlock, mergeFiles,
  parseProjectFiles, projectContext, type ProjectFile, type ProjectState,
} from "@/lib/project";
import { runPiston, runPython, runSql, type RunResult } from "@/lib/runners";
import { cn } from "@/lib/utils";

type Props = { thread: Thread; onUpdate: (thread: Thread) => void };

function messageText(message: UIMessage): string {
  return message.parts.map(part => part.type === "text" ? part.text : "").join("");
}

function fileLanguage(file: ProjectFile): string {
  if (file.language) return file.language.toLowerCase();
  const extension = file.name.split(".").pop()?.toLowerCase();
  return extension === "py" ? "python" : extension === "js" ? "javascript" : extension || "text";
}

function initialProject(thread: Thread): ProjectState {
  return thread.project ?? { files: [], versions: [] };
}

export function ChatWindow({ thread, onUpdate }: Props) {
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, sendMessage, status, error, stop } = useChat({
    id: thread.id,
    messages: thread.messages,
    transport,
  });
  const [prompt, setPrompt] = useState("");
  const [project, setProject] = useState<ProjectState>(() => initialProject(thread));
  const [activeFile, setActiveFile] = useState("");
  const [projectOpen, setProjectOpen] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [publishOpen, setPublishOpen] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [inspect, setInspect] = useState(false);
  const [selectedElement, setSelectedElement] = useState<{ selector: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [device, setDevice] = useState<"desktop" | "tablet" | "phone">("desktop");
  const endRef = useRef<HTMLDivElement>(null);
  const previewFrameRef = useRef<HTMLIFrameElement>(null);
  const lastAppliedMessage = useRef<string | null>(null);
  const lastPersistedState = useRef<string>("");
  const previewToken = useMemo(() => {
    try { return crypto.randomUUID(); } catch { return String(Date.now()); }
  }, []);

  const busy = status === "submitted" || status === "streaming";
  const selectedFile = project.files.find(file => file.name === activeFile) ?? project.files[0] ?? null;
  const preview = useMemo(
    () => buildProjectPreview(project.files, previewToken, inspect),
    [project.files, previewToken, inspect],
  );

  useEffect(() => {
    if (!activeFile && project.files[0]) setActiveFile(project.files[0].name);
    if (activeFile && !project.files.some(file => file.name === activeFile)) {
      setActiveFile(project.files[0]?.name ?? "");
    }
  }, [activeFile, project.files]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: busy ? "auto" : "smooth", block: "end" });
  }, [messages, busy]);

  useEffect(() => {
    function handlePreviewMessage(event: MessageEvent) {
      if (event.source !== previewFrameRef.current?.contentWindow) return;
      const data = event.data as { channel?: string; token?: string; kind?: string; selector?: string; text?: string } | null;
      if (!data || data.channel !== "codepilot-preview" || data.token !== previewToken) return;
      if (data.kind === "select" && typeof data.selector === "string") {
        setSelectedElement({ selector: data.selector, text: typeof data.text === "string" ? data.text : "" });
      }
    }
    window.addEventListener("message", handlePreviewMessage);
    return () => window.removeEventListener("message", handlePreviewMessage);
  }, [previewToken]);

  useEffect(() => {
    if (status !== "ready") return;
    const last = messages[messages.length - 1];
    if (last?.role !== "assistant" || last.id === lastAppliedMessage.current) return;
    const text = messageText(last);
    if (!text || hasIncompleteProjectBlock(text)) return;
    const updates = parseProjectFiles(text);
    if (!updates.length) return;
    lastAppliedMessage.current = last.id;
    setProject(current => ({ ...current, files: mergeFiles(current.files, updates) }));
    setActiveFile(updates[0].name);
    setProjectOpen(true);
  }, [messages, status]);

  useEffect(() => {
    if (status !== "ready") return;
    const firstPrompt = messages.find(message => message.role === "user");
    const titleText = firstPrompt ? messageText(firstPrompt).trim() : "";
    const title = thread.title === "Yeni sohbet" && titleText
      ? titleText.slice(0, 48) + (titleText.length > 48 ? "…" : "")
      : thread.title;
    const stateKey = JSON.stringify({ messageIds: messages.map(message => message.id), project, language: thread.language, title });
    if (lastPersistedState.current === stateKey) return;
    lastPersistedState.current = stateKey;
    onUpdate({ ...thread, title, messages, project, updatedAt: Date.now() });
  }, [messages, project, status, thread, onUpdate]);

  function updateFile(code: string) {
    if (!selectedFile) return;
    setProject(current => ({
      ...current,
      files: current.files.map(file => file.name === selectedFile.name ? { ...file, code } : file),
    }));
    setRunResult(null);
  }

  function addFile() {
    const base = "new-file";
    let name = base + ".txt";
    let index = 1;
    while (project.files.some(file => file.name === name)) name = base + "-" + index++ + ".txt";
    const file = { name, language: "text", code: "" };
    setProject(current => ({ ...current, files: [...current.files, file] }));
    setActiveFile(name);
  }

  function addVersion() {
    if (!project.files.length) return;
    const version = {
      id: crypto.randomUUID(),
      label: "Sürüm " + (project.versions.length + 1),
      createdAt: Date.now(),
      files: project.files.map(file => ({ ...file })),
    };
    setProject(current => ({ ...current, versions: [...current.versions, version] }));
  }

  function restoreVersion(versionId: string) {
    const version = project.versions.find(item => item.id === versionId);
    if (!version) return;
    setProject(current => ({
      ...current,
      files: version.files.map(file => ({ ...file })),
      versions: current.versions,
    }));
    setActiveFile(version.files[0]?.name ?? "");
  }

  async function downloadProject() {
    const zip = new JSZip();
    for (const file of project.files) zip.file(file.name, file.code);
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "codepilot-project.zip";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function runSelected() {
    if (!selectedFile) return;
    setRunning(true);
    setRunResult(null);
    try {
      const language = fileLanguage(selectedFile);
      const result = language === "python"
        ? await runPython(selectedFile.code)
        : language === "sql"
          ? await runSql(selectedFile.code)
          : await runPiston(language, selectedFile.code);
      setRunResult(result);
    } catch (cause) {
      setRunResult({
        ok: false,
        stdout: "",
        stderr: cause instanceof Error ? cause.message : "Çalıştırma başarısız.",
      });
    } finally {
      setRunning(false);
    }
  }

  async function copyCurrentCode() {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = prompt.trim();
    if (!text || busy) return;
    const context = project.files.length
      ? "\n\nGüncel proje dosyaları (değişiklik yaparken bunları temel al):\n" + projectContext(project.files)
      : "";
    setPrompt("");
    await sendMessage({ text: text + context });
  }

  function changeLanguage(language: Language) {
    onUpdate({ ...thread, language, messages, project, updatedAt: Date.now() });
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border/50 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><WandSparkles className="h-5 w-5" /></div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">CodePilot</h1>
            <p className="text-xs text-muted-foreground">Yapay zekâ destekli kodlama alanı</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSelector value={thread.language} onChange={changeLanguage} />
          <Button variant="outline" size="sm" onClick={() => setProjectOpen(value => !value)}><Files className="h-4 w-4" /> Proje</Button>
          <Button variant="outline" size="sm" onClick={() => setPublishOpen(true)}>Paylaş</Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-6">
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
              {messages.length === 0 && (
                <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-5 py-12 text-center sm:py-20">
                  <div className="grid h-16 w-16 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary"><Code2 className="h-8 w-8" /></div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ne geliştirmek istiyorsun?</h2>
                    <p className="text-sm text-muted-foreground">Kod üret, mevcut projeni düzenle, hataları incele ve web projelerini önizle.</p>
                  </div>
                  <div className="grid w-full gap-2 sm:grid-cols-2">
                    {["Responsive bir kişisel portfolyo sitesi oluştur", "Python ile dosya düzenleme aracı yaz", "Bu kodu incele ve hatalarını düzelt", "HTML, CSS ve JavaScript ile yapılacaklar uygulaması yap"].map(item => (
                      <button key={item} type="button" onClick={() => setPrompt(item)} className="rounded-xl border border-border/60 bg-card/60 p-3 text-left text-sm transition hover:border-primary/40 hover:bg-accent/30">{item}</button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((message, index) => {
                const text = messageText(message);
                if (!text.trim()) return null;
                return (
                  <Message key={message.id} from={message.role} className="max-w-full">
                    <div className={cn("mb-1 flex items-center gap-2 text-xs font-medium", message.role === "user" ? "justify-end text-muted-foreground" : "text-primary")}>
                      {message.role === "user" ? "Sen" : "CodePilot"}
                      {message.role === "assistant" && <span className="text-muted-foreground">· yanıt {index + 1}</span>}
                    </div>
                    <MessageContent className={cn("w-full", message.role === "user" && "max-w-[90%]")}>
                      {message.role === "assistant" ? <MessageResponse>{text}</MessageResponse> : <p className="whitespace-pre-wrap">{text}</p>}
                    </MessageContent>
                  </Message>
                );
              })}
              {busy && <div className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" /> CodePilot yanıt hazırlıyor…</div>}
              {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error.message || "Yanıt alınamadı. Tekrar deneyebilirsin."}</div>}
              <div ref={endRef} />
            </div>
          </div>
          <div className="border-t border-border/50 bg-background/95 px-3 py-3 sm:px-6 sm:py-4">
            <form onSubmit={submit} className="mx-auto flex w-full max-w-4xl items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:border-primary/50">
              <Textarea value={prompt} onChange={event => setPrompt(event.target.value)} onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); }
              }} placeholder="Bir özellik iste, kod yazdır veya hatanı paylaş…" rows={1} className="max-h-40 min-h-11 resize-y border-0 bg-transparent px-3 py-3 text-sm shadow-none focus-visible:ring-0" aria-label="Mesaj" />
              {busy ? <Button type="button" size="icon" variant="secondary" onClick={stop} aria-label="Yanıtı durdur"><Square className="h-4 w-4" /></Button> : <Button type="submit" size="icon" disabled={!prompt.trim()} aria-label="Gönder"><Send className="h-4 w-4" /></Button>}
            </form>
            <p className="mx-auto mt-2 max-w-4xl text-center text-[11px] text-muted-foreground">Üretilen kodu çalıştırmadan önce incele. Donanım ve dış servis işlemleri ayrıca doğrulanmalıdır.</p>
          </div>
        </section>

        {projectOpen && (
          <aside className="absolute inset-0 z-20 flex min-w-0 flex-col border-l border-border/50 bg-background shadow-2xl md:static md:z-auto md:w-[min(48vw,680px)] md:shrink-0 md:shadow-none">
            <div className="flex min-h-14 items-center justify-between gap-2 border-b border-border/50 px-3">
              <div className="flex items-center gap-2 text-sm font-semibold"><Files className="h-4 w-4 text-primary" /> Proje çalışma alanı</div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon-sm" onClick={addFile} aria-label="Dosya ekle"><FilePlus2 className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon-sm" onClick={addVersion} disabled={!project.files.length} aria-label="Sürüm kaydet"><Plus className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon-sm" onClick={downloadProject} disabled={!project.files.length} aria-label="Projeyi ZIP indir"><ArrowDownToLine className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon-sm" onClick={() => setProjectOpen(false)} aria-label="Projeyi kapat"><X className="h-4 w-4" /></Button>
              </div>
            </div>
            {project.files.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <Code2 className="h-10 w-10 text-muted-foreground/50" />
                <p className="text-sm font-medium">Henüz proje dosyası yok</p>
                <p className="max-w-xs text-xs text-muted-foreground">CodePilot'tan bir proje oluşturmasını iste. Üretilen dosyalar burada düzenlenebilir ve önizlenebilir.</p>
                <Button size="sm" onClick={() => setProjectOpen(false)}>Sohbete dön</Button>
              </div>
            ) : (
              <>
                <div className="flex min-h-11 items-center gap-1 overflow-x-auto border-b border-border/50 px-2">
                  {project.files.map(file => <button key={file.name} type="button" onClick={() => setActiveFile(file.name)} className={cn("shrink-0 rounded-md px-3 py-2 text-xs font-mono transition", selectedFile?.name === file.name ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60")}>{file.name}</button>)}
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-border/40 px-3 py-2">
                  <span className="truncate text-xs text-muted-foreground">{selectedFile?.name}</span>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={copyCurrentCode}><Copy className="h-3.5 w-3.5" />{copied ? "Kopyalandı" : "Kopyala"}</Button>
                    <Button variant="ghost" size="sm" onClick={() => { setPreviewOpen(value => !value); setRunResult(null); }}><Eye className="h-3.5 w-3.5" />Önizleme</Button>
                    <Button variant="outline" size="sm" disabled={running || !selectedFile || ["html", "css", "javascript", "js"].includes(fileLanguage(selectedFile))} onClick={runSelected}>{running ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}Çalıştır</Button>
                  </div>
                </div>
                {selectedFile && <div className="min-h-0 flex-1 overflow-hidden">
                  <Textarea value={selectedFile.code} onChange={event => updateFile(event.target.value)} spellCheck={false} aria-label={selectedFile.name + " kod editörü"} className="h-full min-h-[220px] resize-none rounded-none border-0 bg-[#0d1117] p-4 font-mono text-xs leading-6 text-slate-100 shadow-none focus-visible:ring-0" />
                </div>}
                {runResult && <div className="max-h-36 overflow-auto border-t border-border/50 bg-card p-3 text-xs">
                  <div className={cn("mb-2 flex items-center gap-2 font-semibold", runResult.ok ? "text-emerald-500" : "text-destructive")}>{runResult.ok ? <Check className="h-4 w-4" /> : <Terminal className="h-4 w-4" />}{runResult.ok ? "Çalıştırma tamamlandı" : "Çalıştırma hatası"}</div>
                  <pre className="whitespace-pre-wrap break-words">{[runResult.stdout, runResult.stderr, runResult.message].filter(Boolean).join("\n") || "Çıktı yok."}</pre>
                </div>}
                {previewOpen && <div className="flex min-h-[220px] flex-1 flex-col border-t border-border/50">
                  <div className="flex min-h-11 items-center justify-between gap-2 px-3">
                    <div className="flex items-center gap-2 text-xs font-medium"><Eye className="h-3.5 w-3.5" /> Canlı önizleme</div>
                    <div className="flex items-center gap-1">
                      {(["desktop", "tablet", "phone"] as const).map(size => <Button key={size} variant={device === size ? "secondary" : "ghost"} size="icon-sm" onClick={() => setDevice(size)} aria-label={size === "desktop" ? "Masaüstü" : size === "tablet" ? "Tablet" : "Telefon"}><Monitor className="h-3.5 w-3.5" /></Button>)}
                      <Button variant={inspect ? "secondary" : "ghost"} size="sm" onClick={() => setInspect(value => !value)}>Öğe seç</Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => setPreviewOpen(false)} aria-label="Önizlemeyi kapat"><ChevronDown className="h-4 w-4" /></Button>
                    </div>
                  </div>
                  <div className="min-h-0 flex-1 overflow-auto bg-muted/40 p-2">
                    <iframe ref={previewFrameRef} title="CodePilot proje önizlemesi" sandbox="allow-scripts" srcDoc={preview} className="mx-auto h-full min-h-[200px] bg-white shadow-sm transition-all" style={{ width: device === "desktop" ? "100%" : device === "tablet" ? "768px" : "390px", maxWidth: "100%" }} onLoad={() => setSelectedElement(null)} />
                  </div>
                  {selectedElement && <div className="border-t border-border/50 px-3 py-2 text-xs text-muted-foreground">Seçilen: <code>{selectedElement.selector}</code> · {selectedElement.text}</div>}
                </div>}
                {project.versions.length > 0 && <div className="flex items-center gap-2 border-t border-border/50 px-3 py-2">
                  <Undo2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <select aria-label="Önceki sürümü geri yükle" defaultValue="" onChange={event => { if (event.target.value) restoreVersion(event.target.value); }} className="min-w-0 flex-1 bg-transparent text-xs text-muted-foreground outline-none">
                    <option value="">Sürüm geçmişi ({project.versions.length})</option>
                    {project.versions.map(version => <option key={version.id} value={version.id}>{version.label} · {new Date(version.createdAt).toLocaleString("tr-TR")}</option>)}
                  </select>
                </div>}
              </>
            )}
          </aside>
        )}
      </div>
      <PublishDialog open={publishOpen} onOpenChange={setPublishOpen} language={thread.language} code={selectedFile?.code ?? ""} />
    </main>
  );
}
