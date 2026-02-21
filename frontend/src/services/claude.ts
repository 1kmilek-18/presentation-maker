import { toDisplayMessage } from '../utils/errorMessage';

const CLAUDE_API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeResponse {
  content: { type: string; text: string }[];
}

/** 開発時は同一オリジンのプロキシを使い CORS を避ける */
const useProxy = import.meta.env.DEV;

export async function callClaudeAPI(
  prompt: string,
  systemPrompt?: string
): Promise<string> {
  const url = useProxy ? '/api/claude' : CLAUDE_API_URL;
  const body = useProxy
    ? JSON.stringify({ prompt, systemPrompt })
    : JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }],
      });
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (!useProxy) {
    headers['x-api-key'] = CLAUDE_API_KEY ?? '';
    headers['anthropic-version'] = '2023-06-01';
  }

  const response = await fetch(url, { method: 'POST', headers, body });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const raw = (data as { error?: string | Record<string, unknown> })?.error;
    const msg = typeof raw === 'string' ? raw : toDisplayMessage(raw, `Claude API error: ${response.status}`);
    throw new Error(msg);
  }
  return (data as ClaudeResponse).content?.[0]?.text ?? '';
}
