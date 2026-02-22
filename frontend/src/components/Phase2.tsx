import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { callClaudeAPI } from '../services/claude';
import { toDisplayMessage } from '../utils/errorMessage';

export function Phase2() {
  const { currentProject, setPhase2Input, appendPhaseMessages } = useProjectStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompletePopup, setShowCompletePopup] = useState(false);
  const input = currentProject?.phase2?.input ?? '';

  const handleReview = async () => {
    if (!currentProject) return;
    setError(null);
    setLoading(true);
    const phase1 = currentProject.phase1;
    const fiveW = phase1?.input
      ? `Why: ${phase1.input.why}\nWho: ${phase1.input.who}\nWhat: ${phase1.input.what}\nWhen: ${phase1.input.when}\nWhere: ${phase1.input.where}`
      : '';
    const userContent = `【5W初期案】\n${fiveW}\n\n【追加情報・補足】\n${input}`;
    appendPhaseMessages(2, [{ role: 'user', content: userContent }]);
    try {
      const systemPrompt = `あなたはプレゼン骨子の改善担当です。ユーザーが提示した5W初期案と追加情報をもとに、改善版の5W（Why/Who/What/When/Where）を見出し付きでまとめてください。`;
      const text = await callClaudeAPI(userContent, systemPrompt);
      appendPhaseMessages(2, [{ role: 'assistant', content: text }]);
      setShowCompletePopup(true);
    } catch (err) {
      setError(toDisplayMessage(err, 'Claude API でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const messages = currentProject?.phase2?.messages ?? [];
  const phase1Messages = currentProject?.phase1?.messages ?? [];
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
          aria-labelledby="phase2-complete-title"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="phase2-complete-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="phase2-complete-title" className="text-lg font-semibold text-gray-800 mb-2">
              改善版レビューが完了しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              結果は下の「改善版レビュー結果」と対話履歴に表示されています。フェーズ3で構成案の生成に進めます。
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

      <h2 className="text-xl font-bold text-gray-800 mb-4">フェーズ2: 5W改善版</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">追加情報・補足（フェーズ1のレビューを踏まえた入力）</label>
        <textarea
          value={input}
          onChange={(e) => setPhase2Input(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          rows={4}
          placeholder="レビュー結果を踏まえて追加した情報や改善した5Wの案を入力"
        />
      </div>

      <button
        type="button"
        onClick={handleReview}
        disabled={loading}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium mb-4"
      >
        {loading ? '改善版生成中...' : '改善版レビューを実行'}
      </button>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {latestResult != null && (
        <div className="mb-6 border-t pt-4" data-testid="phase2-review-result">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">改善版レビュー結果</h3>
          <div className="rounded-lg border border-primary-200 bg-primary-50/80 p-4 max-h-80 overflow-y-auto">
            <div className="text-sm text-gray-800 whitespace-pre-wrap">{latestResult}</div>
          </div>
        </div>
      )}

      {messages.length > 0 && (
        <div className="border-t pt-4 mb-6">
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

      {phase1Messages.length > 0 && (
        <div className="border-t pt-4" data-testid="phase1-review-output">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">フェーズ1のAIレビュー結果（改善の参考にしてください）</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50/50 p-3">
            {phase1Messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg text-sm ${
                  m.role === 'user' ? 'bg-gray-100 text-gray-800' : 'bg-primary-50 text-gray-800'
                }`}
              >
                <span className="font-medium text-gray-500 text-xs">{m.role === 'user' ? 'あなた（入力内容）' : 'AIレビュー'}</span>
                <div className="mt-1 whitespace-pre-wrap">{m.content}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
