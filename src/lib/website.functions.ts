import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { normalizeWebsiteUrl } from '@/lib/website';

const InputSchema = z.object({ url: z.string().min(8).max(2048) });
const MAX_SCREENSHOT_BYTES = 1_900_000;

type InspectionResult = {
  ok: boolean;
  url: string;
  content: string;
  screenshot?: { mediaType: string; dataUrl: string };
  error?: string;
};

async function fetchExternal(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: { 'User-Agent': 'CodePilot-Website-Preview/1.0', Accept: '*/*' },
      redirect: 'manual',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function toDataUrl(bytes: Uint8Array, mediaType: string): string {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return `data:${mediaType};base64,${btoa(binary)}`;
}

export const inspectWebsite = createServerFn({ method: 'POST' })
  .inputValidator((input) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<InspectionResult> => {
    let url: string;
    try {
      url = normalizeWebsiteUrl(data.url);
    } catch (error) {
      return { ok: false, url: data.url, content: '', error: error instanceof Error ? error.message : 'Site adresi geçersiz.' };
    }

    const readerUrl = `https://r.jina.ai/${url}`;
    const screenshotUrl = `https://image.thum.io/get/width/1280/crop/1000/noanimate/${url}`;
    const [readerResult, screenshotResult] = await Promise.allSettled([
      fetchExternal(readerUrl, 22_000),
      fetchExternal(screenshotUrl, 30_000),
    ]);

    let content = '';
    if (readerResult.status === 'fulfilled' && readerResult.value.ok) {
      content = (await readerResult.value.text()).slice(0, 55_000);
    }

    let screenshot: InspectionResult['screenshot'];
    if (screenshotResult.status === 'fulfilled' && screenshotResult.value.ok) {
      const response = screenshotResult.value;
      const mediaType = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
      if (['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(mediaType)) {
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.length > 1000 && bytes.length <= MAX_SCREENSHOT_BYTES) screenshot = { mediaType, dataUrl: toDataUrl(bytes, mediaType) };
      }
    }

    if (!content && !screenshot) {
      return { ok: false, url, content: '', error: 'Site şu anda incelenemedi. Herkese açık olduğundan emin olup tekrar dene.' };
    }
    return { ok: true, url, content, ...(screenshot ? { screenshot } : {}) };
  });