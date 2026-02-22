const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY ?? '').toString().trim();

/** 画像生成に使うモデル。Nano Banana = gemini-2.5-flash-image / Nano Banana Pro = gemini-3-pro-image-preview。環境変数 VITE_GEMINI_IMAGE_MODEL で上書き可 */
const GEMINI_IMAGE_MODEL = (import.meta.env.VITE_GEMINI_IMAGE_MODEL ?? 'gemini-2.5-flash-image').toString().trim() || 'gemini-2.5-flash-image';
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_URL = `${GEMINI_BASE_URL}/models/${GEMINI_IMAGE_MODEL}:generateContent`;

/** API エラーを判別し、利用者向けの分かりやすいメッセージに変換する */
function parseGeminiError(status: number, body: string): Error {
  let detail = '';
  try {
    const data = JSON.parse(body);
    const msg = (data?.error?.message ?? '').toString();
    const reason = data?.error?.details?.[0]?.reason ?? '';

    if (status === 400 && (reason === 'API_KEY_INVALID' || /API key not valid/i.test(msg))) {
      detail =
        'API キーが無効です。次を確認してください: (1) Google AI Studio (https://aistudio.google.com/apikey) で発行したキーを使用しているか (2) キーに余分な空白・改行が含まれていないか (3) キー制限で localhost が許可されているか';
      return new Error(detail);
    }

    if (status === 404 || /is not found for API version|not supported for generateContent/i.test(msg)) {
      detail =
        `指定したモデル（${GEMINI_IMAGE_MODEL}）はこの API では利用できません。モデル名の変更や API の更新により、利用可能なモデルが変わっている可能性があります。環境変数 VITE_GEMINI_IMAGE_MODEL で別のモデルを指定するか、Google AI Studio の「モデル」ドキュメントで現在の一覧を確認してください。`;
      return new Error(detail);
    }

    if (status === 400 && /response_mime_type|allowed mimetypes/i.test(msg)) {
      detail =
        '画像出力の設定が API の仕様と合っていません。アプリのバージョンを更新するか、使用モデル（VITE_GEMINI_IMAGE_MODEL）を変更してください。';
      return new Error(detail);
    }

    if (status === 400 && /response modalities|does not support.*modalities/i.test(msg)) {
      detail =
        '現在のモデルは画像出力に対応していません。画像生成には Nano Banana（Nano Banana Pro）対応モデルが必要です。.env に VITE_GEMINI_IMAGE_MODEL=gemini-2.5-flash-image（Nano Banana）または VITE_GEMINI_IMAGE_MODEL=gemini-3-pro-image-preview（Nano Banana Pro）を設定し、フロントエンドを再起動してください。';
      return new Error(detail);
    }

    if ((status === 429 || status === 403) || /quota exceeded|exceeded your current quota|limit:\s*0/i.test(msg)) {
      const retryMatch = msg.match(/retry in (\d+(?:\.\d+)?)\s*s/i);
      const retrySec = retryMatch ? Math.ceil(Number(retryMatch[1])) : null;
      detail =
        'Gemini API の利用枠（クォータ）を超えました。無料枠の制限に達している可能性があります。しばらく待ってから再試行するか、Google AI Studio のプラン・請求設定（https://ai.google.dev/gemini-api/docs/rate-limits）で利用状況を確認してください。' +
        (retrySec ? ` （約 ${retrySec} 秒後に再試行可能と表示されています）` : '');
      return new Error(detail);
    }

    if (msg) {
      detail = msg;
    }
  } catch {
    detail = body.slice(0, 300);
  }
  return new Error(detail || `Gemini API エラー（${status}）。レスポンスを確認してください。`);
}

/** 資料化で実際の画像生成が可能か（API キーが設定されているか） */
export function isGeminiConfigured(): boolean {
  return GEMINI_API_KEY.length > 0;
}

/** 現在の画像生成用モデル名（Nano Banana / Nano Banana Pro 等） */
export function getGeminiImageModelName(): string {
  return GEMINI_IMAGE_MODEL;
}

export interface GeminiConnectionResult {
  ok: boolean;
  message: string;
  model?: string;
  supportedMethods?: string[];
}

/**
 * Gemini API との接続と、画像生成モデル（Nano Banana / Nano Banana Pro）の利用可否を確認する。
 * List Models API でモデル一覧を取得し、指定モデルが存在し generateContent をサポートするかチェックする。
 */
export async function checkGeminiImageConnection(): Promise<GeminiConnectionResult> {
  if (!GEMINI_API_KEY) {
    return { ok: false, message: 'VITE_GEMINI_API_KEY が設定されていません。.env に API キーを追加してください。' };
  }

  try {
    const listUrl = `${GEMINI_BASE_URL}/models?key=${GEMINI_API_KEY}`;
    const listRes = await fetch(listUrl);
    if (!listRes.ok) {
      const errText = await listRes.text();
      if (listRes.status === 400 || listRes.status === 403) {
        try {
          const data = JSON.parse(errText);
          const msg = data?.error?.message ?? errText;
          if (/API key not valid|invalid.*key/i.test(msg)) {
            return { ok: false, message: 'API キーが無効です。Google AI Studio で正しいキーを発行し、.env の VITE_GEMINI_API_KEY を更新してください。' };
          }
        } catch {
          // ignore
        }
      }
      return { ok: false, message: `モデル一覧の取得に失敗しました（${listRes.status}）。${errText.slice(0, 150)}` };
    }

    const listData = await listRes.json();
    const models: { name: string; supportedGenerationMethods?: string[] }[] = listData?.models ?? [];
    const modelName = `models/${GEMINI_IMAGE_MODEL}`;
    const found = models.find((m: { name: string }) => m.name === modelName);

    if (!found) {
      const available = models.slice(0, 5).map((m: { name: string }) => m.name.replace('models/', '')).join(', ');
      return {
        ok: false,
        message: `画像生成用モデル「${GEMINI_IMAGE_MODEL}」が見つかりません。API で利用可能なモデルが変わっている可能性があります。環境変数 VITE_GEMINI_IMAGE_MODEL で別のモデルを指定するか、利用可能なモデル（例: ${available}）を確認してください。`,
        supportedMethods: found?.supportedGenerationMethods,
      };
    }

    const supportsGenerate = found.supportedGenerationMethods?.includes('generateContent') ?? false;
    if (!supportsGenerate) {
      return {
        ok: false,
        message: `モデル「${GEMINI_IMAGE_MODEL}」は generateContent をサポートしていません。画像出力対応モデル（例: gemini-2.5-flash-image, gemini-3-pro-image-preview）を VITE_GEMINI_IMAGE_MODEL に設定してください。`,
        model: GEMINI_IMAGE_MODEL,
        supportedMethods: found.supportedGenerationMethods,
      };
    }

    return {
      ok: true,
      message: `Gemini に接続できています。画像生成モデル「${GEMINI_IMAGE_MODEL}」（Nano Banana / Nano Banana Pro 系）が利用可能です。`,
      model: GEMINI_IMAGE_MODEL,
      supportedMethods: found.supportedGenerationMethods,
    };
  } catch (e) {
    const err = e instanceof Error ? e.message : String(e);
    return { ok: false, message: `接続確認中にエラーが発生しました: ${err}` };
  }
}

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
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    const err = parseGeminiError(response.status, errText);
    throw err;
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
