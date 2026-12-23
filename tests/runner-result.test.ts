import { expect, test } from 'bun:test';
import { interpretRunnerResult } from '../src/lib/runner-result';
test('successful code with a warning is not treated as a failed run', () => {
  expect(interpretRunnerResult({ result: 'success', stdout: '42', stderr: 'warning', exit_code: '0' }).ok).toBe(true);
});
test('time-limited remote code returns an actionable error', () => {
  const result = interpretRunnerResult({ result: 'timeout', stdout: '' });
  expect(result.ok).toBe(false);
  expect(result.message).toBe('Kod zaman sınırında tamamlanamadı. Sonsuz döngüleri kontrol et.');
});
test('non-zero compilation and execution exits are failures', () => {
  expect(interpretRunnerResult({ result: 'success', build_exit_code: '1' }).ok).toBe(false);
  expect(interpretRunnerResult({ result: 'success', exit_code: '1' }).ok).toBe(false);
});