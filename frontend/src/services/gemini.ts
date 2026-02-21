const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

export interface DesignPromptForGemini {
  name?: string;
  prompt?: string;
  customPrompt?: string;
}

/**
 * スライド1枚分のテキストとデザインプロンプトから画像生成を依頼する。
 * 戻り値: 画像の data URL または URL 文字列。
 * API キー未設定時はプレースホルダー用の data URL を返す。
 */
export async function generateSlideImage(
  slideContent: string,
  designPrompt: DesignPromptForGemini
): Promise<string> {
  const promptText = designPrompt.customPrompt ?? designPrompt.prompt ?? 'シンプルなビジネススライド';
  const userContent = `${promptText}\n\n【スライド本文】\n${slideContent}`;

  if (!GEMINI_API_KEY) {
    return createPlaceholderDataUrl(slideContent.slice(0, 80));
  }

  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: userContent }] }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        responseMimeType: 'image/png',
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error: ${response.status} ${err}`);
  }

  const data = await response.json();
  const part = data.candidates?.[0]?.content?.parts?.find((p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData);
  if (part?.inlineData?.data) {
    return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
  }
  return createPlaceholderDataUrl(slideContent.slice(0, 80));
}

function createPlaceholderDataUrl(label: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, 800, 450);
    ctx.fillStyle = '#6b7280';
    ctx.font = '20px sans-serif';
    ctx.fillText(label.slice(0, 40), 40, 240);
  }
  return canvas.toDataURL('image/png');
}
