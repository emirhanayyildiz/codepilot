import { describe, expect, test } from 'bun:test';
import { extractWebsiteUrls, normalizeWebsiteUrl } from '../src/lib/website';

describe('website sources', () => {
  test('finds at most two unique public website addresses', () => {
    expect(extractWebsiteUrls('Bunu kopyala https://example.com, sonra https://example.org/test. https://example.com')).toEqual([
      'https://example.com',
      'https://example.org/test',
    ]);
  });
  test('accepts public HTTP and HTTPS addresses', () => {
    expect(normalizeWebsiteUrl('https://example.com/path#section')).toBe('https://example.com/path');
    expect(normalizeWebsiteUrl('https://fda.gov')).toBe('https://fda.gov/');
  });
  test('rejects local and private network addresses', () => {
    expect(() => normalizeWebsiteUrl('http://localhost:8080')).toThrow();
    expect(() => normalizeWebsiteUrl('http://192.168.1.10')).toThrow();
    expect(() => normalizeWebsiteUrl('http://127.0.0.1')).toThrow();
    expect(() => normalizeWebsiteUrl('http://[::ffff:127.0.0.1]')).toThrow();
  });
  test('rejects non-web protocols and embedded credentials', () => {
    expect(() => normalizeWebsiteUrl('file:///etc/passwd')).toThrow();
    expect(() => normalizeWebsiteUrl('https://user:secret@example.com')).toThrow();
  });
});