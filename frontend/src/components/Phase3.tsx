import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { callClaudeAPI } from '../services/claude';
import { toDisplayMessage } from '../utils/errorMessage';
import { getPhase2ContentForDownstream } from '../utils/phase2Content';

export function Phase3() {
  const { currentProject, setPhase3Input, appendPhaseMessages } = useProjectStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompletePopup, setShowCompletePopup] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [preferredStructure, setPreferredStructure] = useState('');

  const handleGenerate = async () => {
    if (!currentProject) return;
    setError(null);
    setLoading(true);
    const messages = messageText ? messageText.split('\n').filter(Boolean) : [];
    setPhase3Input(messages, preferredStructure || undefined);
    const phase2Content = getPhase2ContentForDownstream(currentProject);
    const userContent = `【5W改善版】\n${phase2Content}\n\n【メッセージ・要件】\n${messages.join('\n')}\n\n${preferredStructure ? `【希望構成】\n${preferredStructure}` : ''}`;
    appendPhaseMessages(3, [{ role: 'user', content: userContent }]);
    try {
      const systemPrompt = `あなたはスライド構成案の作成者です。5W改善版とメッセージをもとに、スライド構成案を表形式（No. / タイトル / 伝えたいこと / 必要な情報 / 情報の使い道）で出力し、必要に応じてリサーチ用情報リストも出力してください。1枚目は表紙、2枚目は目次とすること。`;
      const text = await callClaudeAPI(userContent, systemPrompt);
      appendPhaseMessages(3, [{ role: 'assistant', content: text }]);
      setShowCompletePopup(true);
    } catch (err) {
      setError(toDisplayMessage(err, 'Claude API でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const messages = currentProject?.phase3?.messages ?? [];
  const latestResult = messages.length > 0
    ? [...messages].reverse().find((m) => m.role === 'assistant')?.content
    : null;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      {showCompletePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="phase3-complete-title"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="phase3-complete-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="phase3-complete-title" className="text-lg font-semibold text-gray-800 mb-2">
              構成案生成が完了しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              結果は下の「構成案生成結果」と対話履歴に表示されています。フェーズ4でスライド文章の生成に進めます。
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

      <h2 className="text-xl font-bold text-gray-800 mb-4">フェーズ3: スライド構成案作成</h2>

      <div className="space-y-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">メッセージ・要件（1行1項目）</label>
          <textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            rows={3}
            placeholder="伝えたいメッセージや構成の希望を入力"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">希望構成（任意）</label>
          <input
            type="text"
            value={preferredStructure}
            onChange={(e) => setPreferredStructure(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            placeholder="例: 表紙→目次→背景→提案→まとめ"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium mb-4"
      >
        {loading ? '構成案生成中...' : '構成案を生成'}
      </button>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {latestResult != null && (
        <div className="mb-6 border-t pt-4" data-testid="phase3-generate-result">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">構成案生成結果</h3>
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
