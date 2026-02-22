import { useState } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { buildPptx, generatedFilesToSlideImages } from '../services/pptx';
import { toDisplayMessage } from '../utils/errorMessage';
import type { GeneratedFile } from '../types';

export function PptxExport() {
  const { currentProject } = useProjectStore();
  const [fileName, setFileName] = useState('presentation.pptx');
  const [order, setOrder] = useState<GeneratedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompletePopup, setShowCompletePopup] = useState(false);

  const files = currentProject?.visualization?.files ?? [];
  const displayList = order.length === files.length ? order : [...files].sort((a, b) => a.slideNumber - b.slideNumber);

  const moveUp = (index: number) => {
    if (index <= 0) return;
    const next = [...displayList];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setOrder(next);
  };

  const moveDown = (index: number) => {
    if (index >= displayList.length - 1) return;
    const next = [...displayList];
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    setOrder(next);
  };

  const handleGenerate = async () => {
    if (files.length === 0) {
      setError('変換対象がありません。資料化で画像を生成してください。');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const list = order.length === files.length ? order : displayList;
      const slides = generatedFilesToSlideImages(list);
      const blob = await buildPptx(slides, fileName);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName.endsWith('.pptx') ? fileName : `${fileName}.pptx`;
      a.click();
      URL.revokeObjectURL(url);
      setShowCompletePopup(true);
    } catch (err) {
      setError(toDisplayMessage(err, 'PPTX生成でエラーが発生しました'));
    } finally {
      setLoading(false);
    }
  };

  if (files.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">PowerPoint変換</h2>
        <p className="text-gray-600 mb-2">変換対象の画像がありません。</p>
        <p className="text-sm text-gray-500">「資料化」でスライド画像を生成してから、ここでPPTXにまとめてダウンロードできます。</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      {showCompletePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pptx-complete-title"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="pptx-complete-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="pptx-complete-title" className="text-lg font-semibold text-gray-800 mb-2">
              PPTXのダウンロードが完了しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              ファイルはブラウザのダウンロード先に保存されています。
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

      <h2 className="text-xl font-bold text-gray-800 mb-4">PowerPoint変換</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">ファイル名</label>
        <input
          type="text"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          placeholder="presentation.pptx"
        />
      </div>

      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">変換対象（並び替え可）</h3>
        <ul className="space-y-2">
          {displayList.map((f, i) => (
            <li key={f.id} className="flex items-center gap-2 border rounded-lg p-2">
              <span className="text-sm text-gray-500 w-8">#{i + 1}</span>
              <img src={f.filePath} alt="" className="w-24 h-14 object-cover rounded" />
              <span className="text-sm flex-1">スライド {f.slideNumber}</span>
              <button
                type="button"
                onClick={() => moveUp(i)}
                disabled={i === 0}
                className="px-2 py-1 text-xs border rounded disabled:opacity-50"
              >
                上
              </button>
              <button
                type="button"
                onClick={() => moveDown(i)}
                disabled={i === displayList.length - 1}
                className="px-2 py-1 text-xs border rounded disabled:opacity-50"
              >
                下
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium mb-4"
      >
        {loading ? '生成中...' : 'PPTXをダウンロード'}
      </button>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}
