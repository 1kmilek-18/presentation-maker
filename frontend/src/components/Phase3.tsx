import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { callClaudeAPI } from '../services/claude';
import { toDisplayMessage } from '../utils/errorMessage';

export function Phase3() {
  const { currentProject, setPhase3Input, appendPhaseMessages } = useProjectStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [preferredStructure, setPreferredStructure] = useState('');

  const handleGenerate = async () => {
    if (!currentProject) return;
    setError(null);
    setLoading(true);
    const messages = messageText ? messageText.split('\n').filter(Boolean) : [];
    setPhase3Input(messages, preferredStructure || undefined);
    const userContent = `【5W改善版】\n${currentProject.phase2?.output ? JSON.stringify(currentProject.phase2.output, null, 2) : '（未入力）'}\n\n【メッセージ・要件】\n${messages.join('\n')}\n\n${preferredStructure ? `【希望構成】\n${preferredStructure}` : ''}`;
    appendPhaseMessages(3, [{ role: 'user', content: userContent }]);
    try {
      const systemPrompt = `あなたはスライド構成案の作成者です。5W改善版とメッセージをもとに、スライド構成案を表形式（No. / タイトル / 伝えたいこと / 必要な情報 / 情報の使い道）で出力し、必要に応じてリサーチ用情報リストも出力してください。1枚目は表紙、2枚目は目次とすること。`;
      const text = await callClaudeAPI(userContent, systemPrompt);
      appendPhaseMessages(3, [{ role: 'assistant', content: text }]);
    } catch (err) {
      setError(toDisplayMessage(err, 'Claude API でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  const messages = currentProject?.phase3?.messages ?? [];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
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
