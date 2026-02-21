import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { callClaudeAPI } from '../services/claude';
import { toDisplayMessage } from '../utils/errorMessage';
import type { FiveWInput } from '../types';

const defaultInput: FiveWInput = {
  why: '',
  who: '',
  what: '',
  when: '',
  where: '',
  documentType: '',
  useCase: '',
};

export function Phase1() {
  const { currentProject, setPhase1Input, appendPhaseMessages } = useProjectStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompletePopup, setShowCompletePopup] = useState(false);
  const input = currentProject?.phase1?.input ?? defaultInput;

  const handleChange = (field: keyof FiveWInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setPhase1Input({ ...input, [field]: e.target.value });
  };

  const handleReview = async () => {
    if (!currentProject) return;
    setError(null);
    setLoading(true);
    const userContent = [
      `【ドキュメント種別】${input.documentType}`,
      `【ユースケース】${input.useCase}`,
      `【Why】${input.why}`,
      `【Who】${input.who}`,
      `【What】${input.what}`,
      `【When】${input.when}`,
      `【Where】${input.where}`,
    ].join('\n');
    appendPhaseMessages(1, [{ role: 'user', content: userContent }]);
    try {
      const systemPrompt = `あなたはプレゼン骨子のレビュアーです。ユーザーが入力した5W（Why/Who/What/When/Where）とドキュメント種別・ユースケースを分析し、問題点を表形式で列挙し、追加で知りたい情報を質問形式で表にまとめてください。`;
      const text = await callClaudeAPI(userContent, systemPrompt);
      appendPhaseMessages(1, [{ role: 'assistant', content: text }]);
      setShowCompletePopup(true);
    } catch (err) {
      setError(toDisplayMessage(err, 'Claude API でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const messages = currentProject?.phase1?.messages ?? [];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      {showCompletePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="phase1-complete-title"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="phase1-complete-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="phase1-complete-title" className="text-lg font-semibold text-gray-800 mb-2">
              AIレビューが完了しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              対話履歴に結果を追加しました。フェーズ2でレビュー結果を踏まえて改善を進められます。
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

      <h2 className="text-xl font-bold text-gray-800 mb-4">フェーズ1: 5W初期案レビュー</h2>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ドキュメント種別</label>
          <input
            type="text"
            value={input.documentType}
            onChange={handleChange('documentType')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            placeholder="例: 経営会議資料"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ユースケース</label>
          <input
            type="text"
            value={input.useCase}
            onChange={handleChange('useCase')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            placeholder="例: 新規事業提案"
          />
        </div>
        {(['why', 'who', 'what', 'when', 'where'] as const).map((key) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {key === 'why' && 'Why（相手にどう動いてほしいか）'}
              {key === 'who' && 'Who（対象者）'}
              {key === 'what' && 'What（伝えたいこと）'}
              {key === 'when' && 'When（いつ）'}
              {key === 'where' && 'Where（実施形式・制約）'}
            </label>
            <textarea
              value={input[key]}
              onChange={handleChange(key)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              rows={2}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleReview}
        disabled={loading}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium mb-4"
      >
        {loading ? 'レビュー中...' : 'AIレビューを実行'}
      </button>

      {error && (
        <div data-testid="phase1-error" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
          {error}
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
