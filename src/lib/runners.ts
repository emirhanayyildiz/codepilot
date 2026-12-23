// Open-source, in-browser (or free public API) code runners.
// - Python: Pyodide (WASM, runs in browser)
// - SQL:    sql.js (SQLite WASM, runs in browser)
// - C++/Java: Wandbox (free public API, CORS allowed)
// - HTML/CSS/JS: rendered via <iframe srcdoc> in the component itself

import { runInWorker } from './browser-runner';

export type RunResult = {
  ok: boolean;
  stdout: string;
  stderr: string;
  message?: string | null;
};

// Isolated, time-bounded browser execution.
export function runPython(code: string): Promise<RunResult> {
  return runInWorker('python', code);
}
export function runSql(code: string): Promise<RunResult> {
  return runInWorker('sql', code);
}

// ----------------- Remote runner via TanStack server function -----------------
// All non-browser, non-Python/SQL languages route through our server function,
// which proxies to Paiza.io (free, no API key). Avoids browser CORS issues.
import { executeCode } from "./run.functions";

const REMOTE_SUPPORTED = new Set([
  "c++", "cpp", "cxx", "c", "java",
  "typescript", "ts",
  "bash", "shell", "sh",
  "go", "rust", "php", "ruby", "rb",
  "kotlin", "swift", "scala", "perl",
  "csharp", "c#",
]);

export async function runPiston(lang: string, code: string): Promise<RunResult> {
  const key = lang.toLowerCase().trim();
  if (!REMOTE_SUPPORTED.has(key)) {
    return {
      ok: false,
      stdout: "",
      stderr: "",
      message: `'${lang}' için çalıştırıcı yok`,
    };
  }
  try {
    const res = await executeCode({ data: { language: key, code } });
    return {
      ok: res.ok,
      stdout: res.stdout ?? "",
      stderr: res.stderr ?? "",
      message: res.message ?? null,
    };
  } catch (e) {
    return {
      ok: false,
      stdout: "",
      stderr: "",
      message: e instanceof Error ? e.message : "Ağ hatası",
    };
  }
}

// Backwards-compatible alias
export const runWandbox = runPiston;