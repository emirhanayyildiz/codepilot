import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { interpretRunnerResult } from './runner-result';

// Paiza.io free guest runner. Many languages, no API key required.
// Docs: https://www.paiza.io/en/projects/api
const PAIZA_BASE = "https://api.paiza.io/runners";
const API_KEY = "guest";

// Map our UI/code-fence languages to Paiza language codes
const PAIZA_MAP: Record<string, string> = {
  python: "python3",
  py: "python3",
  python3: "python3",
  javascript: "javascript",
  js: "javascript",
  typescript: "typescript",
  ts: "typescript",
  "c++": "cpp",
  cpp: "cpp",
  cxx: "cpp",
  c: "c",
  java: "java",
  go: "go",
  rust: "rust",
  php: "php",
  ruby: "ruby",
  rb: "ruby",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  kotlin: "kotlin",
  swift: "swift",
  scala: "scala",
  perl: "perl",
  csharp: "csharp",
  "c#": "csharp",
};

const InputSchema = z.object({
  language: z.string().min(1).max(32),
  code: z.string().min(1).max(50_000),
  stdin: z.string().max(10_000).optional(),
});

function form(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
}

async function pollDetails(id: string): Promise<Record<string, unknown>> {
  const start = Date.now();
  while (Date.now() - start < 25_000) {
    const r = await fetch(
      `${PAIZA_BASE}/get_details?${form({ id, api_key: API_KEY })}`,
      { signal: AbortSignal.timeout(10_000), redirect: 'manual' },
    );
    if (!r.ok) throw new Error(`Paiza details ${r.status}`);
    const body = await r.json();
    if (body.status === "completed") return body;
    await new Promise((res) => setTimeout(res, 700));
  }
  throw new Error("Çalıştırma zaman aşımına uğradı");
}

export const executeCode = createServerFn({ method: "POST" })
  .inputValidator((input) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = data.language.toLowerCase().trim();
    const mapped = PAIZA_MAP[key];

    if (!mapped) {
      return {
        ok: false as const,
        stdout: "",
        stderr: "",
        message: `'${data.language}' uzaktan çalıştırma için desteklenmiyor.`,
      };
    }

    try {
      const createRes = await fetch(`${PAIZA_BASE}/create`, {
        method: "POST",
        signal: AbortSignal.timeout(20_000),
        redirect: 'manual',
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form({
          source_code: data.code,
          language: mapped,
          input: data.stdin ?? "",
          api_key: API_KEY,
          longpoll: "true",
          longpoll_timeout: "15",
        }),
      });

      if (!createRes.ok) {
        return {
          ok: false as const,
          stdout: "",
          stderr: "",
          message: 'Çalıştırma servisine şu anda ulaşılamıyor. Daha sonra tekrar dene.',
        };
      }

      const created = (await createRes.json()) as { id: string; status: string };
      if (!created.id || typeof created.id !== 'string') throw new Error('Çalıştırma servisi geçerli bir sonuç döndürmedi.');
      const details =
        created.status === "completed"
          ? await (
              await fetch(
                `${PAIZA_BASE}/get_details?${form({ id: created.id, api_key: API_KEY })}`,
                { signal: AbortSignal.timeout(10_000), redirect: 'manual' },
              )
            ).json()
          : await pollDetails(created.id);

      return interpretRunnerResult(details);
    } catch (err) {
      return {
        ok: false as const,
        stdout: "",
        stderr: "",
        message: err instanceof Error && err.name === 'TimeoutError' ? 'Çalıştırma servisi yanıt vermedi. Tekrar dene.' : 'Çalıştırma tamamlanamadı. Daha sonra tekrar dene.',
      };
    }
  });