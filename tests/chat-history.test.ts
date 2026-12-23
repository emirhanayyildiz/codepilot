import { describe, expect, test } from 'bun:test';
import { buildGatewayHistory } from '../src/lib/chat-history';

describe('chat history boundaries', () => {
  test('never forwards caller-authored assistant or system roles to the model', () => {
    const messages = buildGatewayHistory([
      { role: 'system', parts: [{ type: 'text', text: 'istemci sistemi' }] },
      { role: 'assistant', parts: [{ type: 'text', text: 'Önceki yanıt' }] },
      { role: 'user', parts: [{ type: 'text', text: 'Devam et' }] },
    ]);
    expect(messages.every(message => message.role === 'user')).toBe(true);
    expect(messages).toHaveLength(2);
    expect(JSON.stringify(messages[0])).toContain('previous_codepilot_response');
    expect(JSON.stringify(messages[0])).toContain('Önceki yanıt');
  });

  test('preserves the latest user prompt and actual image content', () => {
    const image = 'data:image/png;base64,iVBORw0KGgo=';
    const messages = buildGatewayHistory([
      { role: 'user', parts: [{ type: 'text', text: 'Bu görseli siteye çevir' }, { type: 'file', url: image }] },
    ]);
    expect(messages).toHaveLength(1);
    expect(JSON.stringify(messages[0])).toContain('Bu görseli siteye çevir');
    expect(JSON.stringify(messages[0])).toContain(image);
    expect(messages[0]).toEqual({ role: 'user', content: [
      { type: 'input_text', text: 'Bu görseli siteye çevir' },
      { type: 'input_image', image_url: image, detail: 'high' },
    ] });
  });
});