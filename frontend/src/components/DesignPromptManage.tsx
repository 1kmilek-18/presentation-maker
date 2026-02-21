import { useState } from 'react';
import { useDesignPromptStore } from '../stores/designPromptStore';
import type { DesignPrompt, DesignCategory } from '../types';

const CATEGORIES: DesignCategory[] = ['executive', 'internal', 'customer', 'technical', 'other'];
const CATEGORY_LABELS: Record<DesignCategory, string> = {
  executive: '経営会議用',
  internal: '社内報告用',
  customer: '顧客提案用',
  technical: '技術発表用',
  other: 'その他',
};

export function DesignPromptManage() {
  const { prompts, addPrompt, updatePrompt, deletePrompt } = useDesignPromptStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DesignCategory>('other');
  const [customPrompt, setCustomPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updatePrompt(editingId, { name, category, customPrompt: customPrompt || undefined });
      setEditingId(null);
    } else {
      addPrompt({ name, category, customPrompt: customPrompt || undefined });
    }
    setName('');
    setCategory('other');
    setCustomPrompt('');
  };

  const startEdit = (p: DesignPrompt) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category ?? 'other');
    setCustomPrompt(p.customPrompt ?? p.prompt ?? '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setCategory('other');
    setCustomPrompt('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">デザインプロンプト管理</h2>

      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">名前</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            required
            placeholder="例: シンプルビジネス"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">カテゴリ</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as DesignCategory)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">プロンプト（自由記述）</label>
          <textarea
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            rows={3}
            placeholder="資料のデザイン指示（色・レイアウト・トーンなど）"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
          >
            {editingId ? '更新' : '登録'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
            >
              キャンセル
            </button>
          )}
        </div>
      </form>

      <h3 className="text-sm font-semibold text-gray-700 mb-2">登録済み一覧</h3>
      {prompts.length === 0 ? (
        <p className="text-gray-500 text-sm">まだ登録されていません。</p>
      ) : (
        <ul className="space-y-2">
          {prompts.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between border rounded-lg p-3 text-sm"
            >
              <div>
                <span className="font-medium">{p.name}</span>
                {p.category && (
                  <span className="ml-2 text-gray-500">{CATEGORY_LABELS[p.category]}</span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="text-primary-600 hover:underline"
                >
                  編集
                </button>
                <button
                  type="button"
                  onClick={() => deletePrompt(p.id)}
                  className="text-red-600 hover:underline"
                >
                  削除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
