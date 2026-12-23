const PRIVATE_HOST = /(?:^|\.)(?:localhost|local|internal|home|lan)$/i;

function isPrivateIpv4(hostname: string): boolean {
  const parts = hostname.split('.');
  if (parts.length !== 4 || parts.some(part => !/^\d{1,3}$/.test(part))) return false;
  const numbers = parts.map(Number);
  if (numbers.some(part => part > 255)) return true;
  const [a = 0, b = 0] = numbers;
  return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168) || (a === 192 && b === 0)
    || (a === 198 && (b === 18 || b === 19)) || a >= 224;
}

export function normalizeWebsiteUrl(input: string): string {
  const url = new URL(input.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Yalnızca herkese açık HTTP veya HTTPS adresleri desteklenir.');
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (PRIVATE_HOST.test(hostname) || isPrivateIpv4(hostname) || hostname === '::' || hostname === '::1'
    || (hostname.includes(':') && (/^(?:fc|fd|fe8|fe9|fea|feb)/i.test(hostname) || hostname.startsWith('::ffff:')))) {
    throw new Error('Yerel veya özel ağ adresleri kullanılamaz.');
  }
  url.hash = '';
  return url.toString();
}

export function extractWebsiteUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"'`[\]{}]+/gi) || [];
  return [...new Set(matches.map(match => match.replace(/[.,!?;:)+]+$/g, '')))].slice(0, 2);
}