import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectStore } from '../stores/projectStore';
import { isSupabaseConfigured, syncProjectToSupabase } from '../services/projectSync';
import { toDisplayMessage } from '../utils/errorMessage';
import { Phase1 } from '../components/Phase1';
import { Phase2 } from '../components/Phase2';
import { Phase3 } from '../components/Phase3';
import { Phase4 } from '../components/Phase4';
import { DesignPromptManage } from '../components/DesignPromptManage';
import { Visualization } from '../components/Visualization';
import { PptxExport } from '../components/PptxExport';

type Section = 'phase1' | 'phase2' | 'phase3' | 'phase4' | 'design-prompts' | 'visualization' | 'pptx';

export function MainWork() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { currentProject, projects, loadProject, saveProject } = useProjectStore();
  const [section, setSection] = useState<Section>('phase1');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showSaveSuccessPopup, setShowSaveSuccessPopup] = useState(false);

  const handleSave = () => {
    if (!currentProject) return;
    saveProject();
    setSaveError(null);
    if (isSupabaseConfigured()) {
      syncProjectToSupabase(useProjectStore.getState().currentProject!)
        .then(() => setShowSaveSuccessPopup(true))
        .catch((err) => {
          setSaveError(toDisplayMessage(err, '同期に失敗しました'));
        });
    } else {
      setShowSaveSuccessPopup(true);
    }
  };

  const project = currentProject ?? (projectId ? projects.find((p) => p.id === projectId) : null);
  if (projectId && !project) {
    loadProject(projectId);
  }
  if (!project) {
    navigate('/', { replace: true });
    return null;
  }
  if (currentProject?.id !== project.id) {
    loadProject(project.id);
    return null;
  }

  const goHome = () => navigate('/');

  const sections: { id: Section; label: string }[] = [
    { id: 'phase1', label: 'フェーズ1: 5Wレビュー' },
    { id: 'phase2', label: 'フェーズ2: 5W改善' },
    { id: 'phase3', label: 'フェーズ3: 構成案作成' },
    { id: 'phase4', label: 'フェーズ4: 文章生成' },
    { id: 'design-prompts', label: 'デザインプロンプト' },
    { id: 'visualization', label: '資料化' },
    { id: 'pptx', label: 'PowerPoint変換' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {showSaveSuccessPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-success-title"
          onClick={() => setShowSaveSuccessPopup(false)}
        >
          <div
            className="bg-white rounded-xl shadow-lg border max-w-sm w-full p-6"
            data-testid="save-success-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="save-success-title" className="text-lg font-semibold text-gray-800 mb-2">
              保存しました
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {isSupabaseConfigured()
                ? 'プロジェクトを保存し、クラウドと同期しました。'
                : 'プロジェクトを保存しました。'}
            </p>
            <button
              type="button"
              onClick={() => setShowSaveSuccessPopup(false)}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      <header className="bg-white shadow-sm border-b shrink-0">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={goHome}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              ホーム
            </button>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              プロジェクト一覧
            </button>
            <h1 className="text-lg font-bold text-gray-800 truncate max-w-xs" title={project.name}>
              {project.name}
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm"
            >
              保存
            </button>
            {saveError && (
              <span className="text-red-600 text-sm">{saveError}</span>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="w-56 bg-white border-r shrink-0 flex flex-col">
          <nav className="p-3 space-y-1">
            <p className="text-xs text-gray-500 uppercase tracking-wider px-3 py-2">フェーズ</p>
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition ${
                  section === s.id
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            {section === 'phase1' && <Phase1 />}
            {section === 'phase2' && <Phase2 />}
            {section === 'phase3' && <Phase3 />}
            {section === 'phase4' && <Phase4 />}
            {section === 'design-prompts' && <DesignPromptManage />}
            {section === 'visualization' && <Visualization />}
            {section === 'pptx' && <PptxExport />}
          </div>
        </main>
      </div>
    </div>
  );
}
