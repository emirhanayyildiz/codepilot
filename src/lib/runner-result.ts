import type { RunResult } from './runners';

type Details = { result?: string; stdout?: string; stderr?: string; build_stderr?: string; exit_code?: string | number | null; build_exit_code?: string | number | null };
export function interpretRunnerResult(details: Details): RunResult {
  const stdout = details.stdout || '';
  const stderr = [details.build_stderr, details.stderr].filter(Boolean).join('\n');
  const ok = details.result === 'success' && Number(details.exit_code ?? 0) === 0 && Number(details.build_exit_code ?? 0) === 0;
  const messages: Record<string, string> = {
    timeout: 'Kod zaman sınırında tamamlanamadı. Sonsuz döngüleri kontrol et.',
    failure: 'Kod çalıştırılırken hata oluştu.',
    error: 'Kod çalıştırılırken hata oluştu.',
  };
  return { ok, stdout, stderr, message: ok || stderr ? null : messages[details.result || ''] || 'Kod tamamlanamadı. Derleme veya çalıştırma sonucunu kontrol et.' };
}