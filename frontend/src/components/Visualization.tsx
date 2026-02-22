import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { useDesignPromptStore } from '../stores/designPromptStore';
import { generateSlideImage, isGeminiConfigured, checkGeminiImageConnection, getGeminiImageModelName } from '../services/gemini';
import { toDisplayMessage } from '../utils/errorMessage';
import { getPhase4SlidesForVisualization } from '../utils/phase4Content';
import { buildContentMarkdown, buildDesignMarkdown, createMarkdownDownloadBlob } from '../utils/visualizationMarkdown';
import type { GeneratedFile } from '../types';

/** 画像生成に渡すデザインプロンプト文言（customPrompt / prompt を確実に参照） */
function getDesignPromptText(prompt: { customPrompt?: string; prompt?: string } | undefined): string {
  if (!prompt) return '';
  return (prompt.customPrompt ?? prompt.prompt ?? '').trim() || 'シンプルなビジネススライド';
}

export function Visualization() {
  const { currentProject, setVisualization } = useProjectStore();
  const { prompts, getById } = useDesignPromptStore();
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompletePopup, setShowCompletePopup] = useState(false);
  const [connectionCheck, setConnectionCheck] = useState<{ ok: boolean; message: string; model?: string } | null>(null);
  const [checkLoading, setCheckLoading] = useState(false);

  const toGenerate = getPhase4SlidesForVisualization(currentProject ?? null);
  const selectedPrompt = selectedPromptId ? getById(selectedPromptId) : undefined;
  const designPromptText = getDesignPromptText(selectedPrompt);
  const geminiConfigured = isGeminiConfigured();

  const handleCheckConnection = async () => {
    setConnectionCheck(null);
    setCheckLoading(true);
    try {
      const result = await checkGeminiImageConnection();
      setConnectionCheck({ ok: result.ok, message: result.message, model: result.model });
    } finally {
      setCheckLoading(false);
    }
  };

  const canExportMarkdown = toGenerate.length > 0 && selectedPromptId && selectedPrompt;

  const handleExportMarkdown = () => {
    if (!currentProject || !selectedPrompt) return;
    const ts = Date.now();
    const contentMd = buildContentMarkdown(currentProject);
    const designMd = buildDesignMarkdown(selectedPrompt);
    const contentBlob = createMarkdownDownloadBlob(contentMd, `content-${ts}.md`);
    const designBlob = createMarkdownDownloadBlob(designMd, `design-${ts}.md`);
    [contentBlob, designBlob].forEach(({ url, filename }) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const handleGenerate = async () => {
    if (!currentProject || !selectedPromptId) return;
    const designPrompt = getById(selectedPromptId);
    if (!designPrompt) return;
    setError(null);
    setLoading(true);
    try {
      const slides = getPhase4SlidesForVisualization(currentProject);
      if (slides.length === 0) {
        setError('フェーズ4でスライド文章を生成してから資料化してください。');
        setLoading(false);
        return;
      }

      const files: GeneratedFile[] = [];
      for (const item of slides) {
        const filePath = await generateSlideImage(item.content, {
          name: designPrompt.name,
          prompt: designPrompt.prompt,
          customPrompt: designPrompt.customPrompt,
        });
        files.push({
          id: crypto.randomUUID(),
          projectId: currentProject.id,
          designPromptId: designPrompt.id,
          fileType: 'image',
          filePath,
          slideNumber: item.slideNumber,
        });
      }
      setVisualization(designPrompt.id, files);
      setShowCompletePopup(true);
    } catch (err) {
      setError(toDisplayMessage(err, '画像生成でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const files = currentProject?.visualization?.files ?? [];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      {showCompletePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="visualization-complete-title"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="visualization-complete-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="visualization-complete-title" className="text-lg font-semibold text-gray-800 mb-2">
              画像生成が完了しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {files.length}枚のスライド画像を生成しました。下のプレビューで確認し、PowerPoint変換でPPTXをダウンロードできます。
            </p>
            <button
              type="button"
              onClick={() => setShowCompletePopup(false)}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold text-gray-800 mb-4">資料化</h2>

      {!geminiConfigured && (
        <div className="mb-4 p-3 rounded-lg border border-amber-300 bg-amber-50 text-sm text-amber-800" role="alert">
          <strong>Gemini API キーが未設定です。</strong> 環境変数 <code className="bg-amber-100 px-1 rounded">VITE_GEMINI_API_KEY</code> を設定すると、実際のスライド画像が生成されます。現在はプレースホルダー画像のみ表示されます。
        </div>
      )}

      {geminiConfigured && (
        <div className="mb-4 p-3 rounded-lg border border-gray-200 bg-gray-50 text-sm" data-testid="gemini-connection-check">
          <p className="text-gray-700 mb-2">
            画像生成モデル: <code className="bg-gray-200 px-1 rounded">{getGeminiImageModelName()}</code>（Nano Banana / Nano Banana Pro 系）
          </p>
          <button
            type="button"
            onClick={handleCheckConnection}
            disabled={checkLoading}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded text-gray-700 hover:bg-gray-100 disabled:opacity-50 text-sm font-medium"
          >
            {checkLoading ? '確認中...' : 'Gemini 接続・モデル確認'}
          </button>
          {connectionCheck && (
            <div
              className={`mt-2 p-2 rounded text-sm break-words whitespace-pre-wrap ${connectionCheck.ok ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}
              role="status"
            >
              {connectionCheck.message}
            </div>
          )}
        </div>
      )}

      {toGenerate.length > 0 ? (
        <div className="mb-4 p-3 rounded-lg border border-primary-200 bg-primary-50/50 text-sm text-gray-700" data-testid="phase4-slides-preview">
          <span className="font-medium">フェーズ4のスライド文章</span>を引き継いでいます（{toGenerate.length}枚分）。この内容と下記デザインプロンプトをベースに画像を生成します。
        </div>
      ) : (
        <div className="mb-4 p-3 rounded-lg border border-amber-200 bg-amber-50/50 text-sm text-amber-800">
          フェーズ4でスライド文章を生成すると、ここに反映されます。未生成の場合は画像生成できません。
        </div>
      )}

      <div className="space-y-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">デザインプロンプト</label>
          <select
            value={selectedPromptId}
            onChange={(e) => setSelectedPromptId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">選択してください</option>
            {prompts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {prompts.length === 0 && (
            <p className="text-xs text-gray-500 mt-1">サイドバー「デザインプロンプト」で登録してください。</p>
          )}
        </div>
        {selectedPromptId && designPromptText && (
          <div className="rounded-lg border border-gray-200 overflow-hidden" data-testid="design-prompt-content">
            <h3 className="text-sm font-semibold text-gray-700 bg-gray-50 px-3 py-2 border-b border-gray-200">
              使用するデザインプロンプトの内容（画像生成のベース）
            </h3>
            <div className="p-3 max-h-32 overflow-y-auto bg-white text-sm text-gray-800 whitespace-pre-wrap">
              {designPromptText}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading || !selectedPromptId}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium"
        >
          {loading ? '生成中...' : '画像を生成'}
        </button>
        <button
          type="button"
          onClick={handleExportMarkdown}
          disabled={!canExportMarkdown}
          className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-sm font-medium"
          title={canExportMarkdown ? '主要な内容（スライド文章）とデザインプロンプトを別々のマークダウンでダウンロード' : 'フェーズ4の文章生成とデザインプロンプトの選択が必要です'}
        >
          資料用マークダウンを出力（内容・デザインの2ファイル）
        </button>
      </div>

      {canExportMarkdown && (
        <div className="mb-4 p-3 rounded-lg border border-blue-200 bg-blue-50/50 text-sm text-gray-700">
          <strong>別のやり方:</strong> 上で出力した「主要な内容」と「デザイン」の2つのマークダウンをノートブック（例: NotebookLM）にアップロードし、そのノートブックを選択して資料化するフローも検討できます。
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 break-words whitespace-pre-wrap" role="alert">
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">プレビュー</h3>
          <div className="grid grid-cols-2 gap-4">
            {files
              .sort((a, b) => a.slideNumber - b.slideNumber)
              .map((f) => {
                const isValidImageUrl = typeof f.filePath === 'string' && (f.filePath.startsWith('data:') || f.filePath.startsWith('blob:') || f.filePath.startsWith('https:'));
                return (
                  <div key={f.id} className="border rounded-lg overflow-hidden">
                    {isValidImageUrl ? (
                      <img
                        src={f.filePath}
                        alt={`スライド ${f.slideNumber}`}
                        className="w-full h-auto object-contain bg-gray-100"
                      />
                    ) : (
                      <div className="w-full aspect-video bg-gray-100 flex items-center justify-center text-gray-500 text-sm p-4">
                        画像を読み込めません（スライド {f.slideNumber}）
                      </div>
                    )}
                    <p className="text-xs text-gray-500 p-2">スライド {f.slideNumber}</p>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
