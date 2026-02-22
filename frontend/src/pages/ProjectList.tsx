import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '../stores/projectStore';
import type { Project } from '../types';

function sortByUpdatedAt(projects: Project[]): Project[] {
  return [...projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function ProjectList() {
  const navigate = useNavigate();
  const { projects, createProject, loadProject, duplicateProject, renameProject, deleteProject } = useProjectStore();
  const sortedProjects = sortByUpdatedAt(projects);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameName, setRenameName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const handleNewClick = () => {
    setNewProjectName('');
    setShowNewModal(true);
  };

  const handleNewSubmit = () => {
    const name = newProjectName.trim() || `プロジェクト ${projects.length + 1}`;
    createProject(name);
    setShowNewModal(false);
    const created = useProjectStore.getState().currentProject;
    if (created) navigate(`/project/${created.id}`);
  };

  const handleRenameClick = (p: Project) => {
    setRenameId(p.id);
    setRenameName(p.name);
  };

  const handleRenameSubmit = () => {
    if (renameId && renameName.trim()) {
      renameProject(renameId, renameName.trim());
      setRenameId(null);
      setRenameName('');
    }
  };

  const handleOpen = (id: string) => {
    loadProject(id);
    navigate(`/project/${id}`);
  };

  const handleDuplicate = (id: string) => {
    duplicateProject(id);
    const current = useProjectStore.getState().currentProject;
    if (current) navigate(`/project/${current.id}`);
  };

  const handleDeleteClick = (p: Project) => {
    setDeleteTarget(p);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const wasCurrent = useProjectStore.getState().currentProject?.id === deleteTarget.id;
    deleteProject(deleteTarget.id);
    setDeleteTarget(null);
    if (wasCurrent) navigate('/projects');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Presentation Builder</h1>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            ホーム
          </button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">過去に実行したプロジェクト一覧</h2>
          <button
            type="button"
            onClick={handleNewClick}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
          >
            新規作成
          </button>
        </div>

        {showNewModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-project-title"
            onClick={() => setShowNewModal(false)}
          >
            <div
              className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="new-project-title" className="text-lg font-semibold text-gray-800 mb-2">
                新規プロジェクト
              </h3>
              <label className="block text-sm font-medium text-gray-700 mb-1">プロジェクト名</label>
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNewSubmit()}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4"
                placeholder="例: 経営会議資料 2025年1月"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleNewSubmit}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm"
                >
                  作成
                </button>
              </div>
            </div>
          </div>
        )}

        {renameId && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-project-title"
            onClick={() => { setRenameId(null); setRenameName(''); }}
          >
            <div
              className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="rename-project-title" className="text-lg font-semibold text-gray-800 mb-2">
                プロジェクト名を変更
              </h3>
              <label className="block text-sm font-medium text-gray-700 mb-1">プロジェクト名</label>
              <input
                type="text"
                value={renameName}
                onChange={(e) => setRenameName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit()}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4"
                placeholder="プロジェクト名"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setRenameId(null); setRenameName(''); }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleRenameSubmit}
                  disabled={!renameName.trim()}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm"
                >
                  変更
                </button>
              </div>
            </div>
          </div>
        )}

        {deleteTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            onClick={() => setDeleteTarget(null)}
          >
            <div
              className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="delete-project-title" className="text-lg font-semibold text-gray-800 mb-2">
                プロジェクトを削除
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                「{deleteTarget.name}」を削除します。この操作は取り消せません。よろしいですか？
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                >
                  削除する
                </button>
              </div>
            </div>
          </div>
        )}

        {sortedProjects.length === 0 ? (
          <p className="text-gray-500 py-8">プロジェクトがありません。新規作成するか、ホームから作成してください。</p>
        ) : (
          <ul className="space-y-2" data-testid="project-list">
            {sortedProjects.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between bg-white rounded-lg border p-4 hover:border-primary-500 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => handleOpen(p.id)}
                  className="text-left flex-1 min-w-0"
                >
                  <span className="font-medium text-gray-800 block truncate">{p.name}</span>
                  <span className="text-xs text-gray-500">
                    更新: {new Date(p.updatedAt).toLocaleString('ja')}
                    {' · '}
                    作成: {new Date(p.createdAt).toLocaleString('ja')}
                  </span>
                </button>
                <div className="flex gap-2 ml-4 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRenameClick(p)}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    名前を変更
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpen(p.id)}
                    className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    開く
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(p.id)}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    複製
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(p)}
                    className="px-3 py-1.5 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50"
                  >
                    削除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
