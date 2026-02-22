import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { callClaudeAPI } from '../services/claude';
import { toDisplayMessage } from '../utils/errorMessage';
import { getPhase2ContentForDownstream } from '../utils/phase2Content';
import { getPhase3ContentForDownstream } from '../utils/phase3Content';

export function Phase4() {
  const { currentProject, setPhase4Input, appendPhaseMessages } = useProjectStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompletePopup, setShowCompletePopup] = useState(false);
  const factSheet = currentProject?.phase4?.input ?? '';
  const mode = currentProject?.phase4?.mode ?? 'normal';

  const handleGenerate = async () => {
    if (!currentProject) return;
    setError(null);
    setPhase4Input(factSheet, mode);
    setLoading(true);
    const structure = getPhase3ContentForDownstream(currentProject);
    const improved = getPhase2ContentForDownstream(currentProject);
    const userContent = `【5W改善版】\n${improved}\n\n【スライド構成案】\n${structure}\n\n【ファクトシート・補足】\n${factSheet}`;
    appendPhaseMessages(4, [{ role: 'user', content: userContent }]);
    try {
      const systemPrompt = mode === 'verbose'
        ? `あなたはスライド文章の作成者です。構成案とファクトシートに基づき、各スライドのタイトル・メッセージ・メインコンテンツを生成してください。文章量多め版: 各項目に2〜4文の補足、1スライド200〜300文字目安。表はMarkdown形式。`
        : `あなたはスライド文章の作成者です。構成案とファクトシートに基づき、各スライドのタイトル・メッセージ・メインコンテンツを簡潔に生成してください。表はMarkdown形式。`;
      const text = await callClaudeAPI(userContent, systemPrompt);
      appendPhaseMessages(4, [{ role: 'assistant', content: text }]);
      setShowCompletePopup(true);
    } catch (err) {
      setError(toDisplayMessage(err, 'Claude API でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const messages = currentProject?.phase4?.messages ?? [];
  const latestResult = messages.length > 0
    ? [...messages].reverse().find((m) => m.role === 'assistant')?.content
    : null;

  const phase3Preview = getPhase3ContentForDownstream(currentProject);

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      {showCompletePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="phase4-complete-title"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="phase4-complete-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="phase4-complete-title" className="text-lg font-semibold text-gray-800 mb-2">
              スライド文章生成が完了しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              結果は下の「スライド文章生成結果」と対話履歴に表示されています。資料化で画像生成に進めます。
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

      <h2 className="text-xl font-bold text-gray-800 mb-4">フェーズ4: スライド文章生成</h2>

      {phase3Preview !== '（未入力）' && (
        <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden" data-testid="phase4-phase3-preview">
          <h3 className="text-sm font-semibold text-gray-700 bg-gray-50 px-4 py-2 border-b border-gray-200">
            フェーズ3の成果物（スライド構成案）— 事前確認
          </h3>
          <div className="p-4 max-h-64 overflow-y-auto bg-white">
            <div className="text-sm text-gray-800 whitespace-pre-wrap">{phase3Preview}</div>
          </div>
        </div>
      )}

      <div className="space-y-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ファクトシート・補足情報</label>
          <textarea
            value={factSheet}
            onChange={(e) => setPhase4Input(e.target.value, mode)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            rows={5}
            placeholder="数値・事実・引用などスライドに含めたい情報"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="mode"
              checked={mode === 'normal'}
              onChange={() => setPhase4Input(factSheet, 'normal')}
              className="text-primary-600"
            />
            <span className="text-sm">通常</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="mode"
              checked={mode === 'verbose'}
              onChange={() => setPhase4Input(factSheet, 'verbose')}
              className="text-primary-600"
            />
            <span className="text-sm">文章量多め</span>
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium mb-4"
      >
        {loading ? '文章生成中...' : 'スライド文章を生成'}
      </button>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {latestResult != null && (
        <div className="mb-6 border-t pt-4" data-testid="phase4-generate-result">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">スライド文章生成結果</h3>
          <div className="rounded-lg border border-primary-200 bg-primary-50/80 p-4 max-h-80 overflow-y-auto">
            <div className="text-sm text-gray-800 whitespace-pre-wrap">{latestResult}</div>
          </div>
        </div>
      )}

      {messages.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">対話履歴</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg text-sm ${
                  m.role === 'user' ? 'bg-gray-100 text-gray-800' : 'bg-primary-50 text-gray-800'
                }`}
              >
                <span className="font-medium text-gray-500 text-xs">{m.role === 'user' ? 'あなた' : 'AI'}</span>
                <div className="mt-1 whitespace-pre-wrap">{m.content}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
