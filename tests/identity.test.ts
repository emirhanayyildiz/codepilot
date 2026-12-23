import { expect, test } from 'bun:test';
import { isCreatorQuestion } from '../src/lib/identity';
test('recognizes Turkish creator questions with Turkish characters', () => {
  expect(isCreatorQuestion('seni kim yaptı?')).toBe(true);
  expect(isCreatorQuestion('CodePilotı kim geliştirdi?')).toBe(true);
  expect(isCreatorQuestion('Geliştiricin kim?')).toBe(true);
});
test('does not replace ordinary code requests with creator answers', () => {
  expect(isCreatorQuestion('seni kim yaptı yazan bir buton oluştur')).toBe(false);
  expect(isCreatorQuestion('Python kodu yaz')).toBe(false);
});