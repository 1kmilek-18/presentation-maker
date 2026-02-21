import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { useDesignPromptStore } from '../stores/designPromptStore';
import { generateSlideImage } from '../services/gemini';
import { toDisplayMessage } from '../utils/errorMessage';
import type { GeneratedFile } from '../types';

export function Visualization() {
  const { currentProject, setVisualization } = useProjectStore();
  const { prompts, getById } = useDesignPromptStore();
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const phase4 = currentProject?.phase4;
  const slideContents = phase4?.output ?? [];
  const lastMessage = phase4?.messages?.filter((m) => m.role === 'assistant').pop()?.content ?? '';

  const handleGenerate = async () => {
    if (!currentProject || !selectedPromptId) return;
    const designPrompt = getById(selectedPromptId);
    if (!designPrompt) return;
    setError(null);
    setLoading(true);
    try {
      const toGenerate: { slideNumber: number; content: string }[] = [];
      if (slideContents.length > 0) {
        slideContents.forEach((s) => {
          toGenerate.push({
            slideNumber: s.slideNumber,
            content: [s.title, s.message, s.mainContent].filter(Boolean).join('\n'),
          });
        });
      } else if (lastMessage) {
        toGenerate.push({ slideNumber: 1, content: lastMessage });
      } else {
        setError('フェーズ4でスライド文章を生成してから資料化してください。');
        setLoading(false);
        return;
      }

      const files: GeneratedFile[] = [];
      for (const item of toGenerate) {
        const filePath = await generateSlideImage(item.content, designPrompt);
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
    } catch (err) {
      setError(toDisplayMessage(err, '画像生成でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const files = currentProject?.visualization?.files ?? [];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">資料化</h2>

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
      </div>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading || !selectedPromptId}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium mb-4"
      >
        {loading ? '生成中...' : '画像を生成'}
      </button>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">プレビュー</h3>
          <div className="grid grid-cols-2 gap-4">
            {files
              .sort((a, b) => a.slideNumber - b.slideNumber)
              .map((f) => (
                <div key={f.id} className="border rounded-lg overflow-hidden">
                  <img
                    src={f.filePath}
                    alt={`スライド ${f.slideNumber}`}
                    className="w-full h-auto object-contain bg-gray-100"
                  />
                  <p className="text-xs text-gray-500 p-2">スライド {f.slideNumber}</p>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
