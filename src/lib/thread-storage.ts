import { z } from 'zod';
import type { Thread } from '@/hooks/use-threads';

const fileSchema = z.object({ name: z.string().min(1), language: z.string(), code: z.string() });
const versionSchema = z.object({ id: z.string(), label: z.string(), createdAt: z.number().finite(), files: z.array(fileSchema), messageId: z.string().optional() });
const threadSchema = z.object({
  id: z.string().min(1), title: z.string(),
  language: z.enum(['python', 'c++', 'html', 'css', 'javascript', 'java', 'sql', 'typescript', 'go', 'rust', 'php', 'ruby', 'csharp', 'kotlin']),
  updatedAt: z.number().finite(),
  messages: z.array(z.object({ id: z.string(), role: z.enum(['user', 'assistant', 'system']), parts: z.array(z.object({ type: z.string() }).passthrough()) }).passthrough()),
  project: z.object({ files: z.array(fileSchema), versions: z.array(versionSchema) }).optional(),
});

// Salvage intact conversations independently; one damaged entry cannot crash all chats.
export function parseStoredThreads(raw: string | null): Thread[] {
  if (!raw) return [];
  try {
    const entries: unknown = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    return entries.flatMap(entry => {
      const result = threadSchema.safeParse(entry);
      if (!result.success) return [];
      const validParts = result.data.messages.every(message => message.parts.every(part =>
        (part.type !== 'text' || typeof part['text'] === 'string') &&
        (part.type !== 'file' || (typeof part['url'] === 'string' && typeof part['mediaType'] === 'string'))));
      return validParts ? [result.data as Thread] : [];
    });
  } catch { return []; }
}