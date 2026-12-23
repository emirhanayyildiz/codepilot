import { expect, test } from 'bun:test';
import { parseStoredThreads } from '../src/lib/thread-storage';

const thread = { id: 'saved', title: 'Proje', language: 'python', updatedAt: 123, messages: [{ id: 'message', role: 'user', parts: [{ type: 'text', text: 'print(42)' }] }], project: { files: [{ name: 'main.py', language: 'python', code: 'print(42)' }], versions: [] } };
test('retains a valid saved project beside a damaged conversation', () => {
  expect(parseStoredThreads(JSON.stringify([null, { id: 'broken' }, thread]))).toEqual([thread]);
});
test('rejects malformed text messages before rendering', () => {
  expect(parseStoredThreads(JSON.stringify([{ ...thread, messages: [{ id: 'bad', role: 'user', parts: [{ type: 'text' }] }] }]))).toEqual([]);
});
test('handles invalid JSON and non-array storage', () => {
  expect(parseStoredThreads('{')).toEqual([]);
  expect(parseStoredThreads('{}')).toEqual([]);
});