import type { Project } from '../types';

/**
 * フェーズ4で参照するスライド構成案テキストを返す。
 * phase3.output（構造化）が無い場合は、対話履歴の最終AI返答（構成案生成結果）を使う。
 */
export function getPhase3ContentForDownstream(project: Project | null): string {
  if (!project?.phase3) return '（未入力）';
  if (project.phase3.output) {
    return JSON.stringify(project.phase3.output, null, 2);
  }
  const lastAssistant = [...(project.phase3.messages ?? [])]
    .reverse()
    .find((m) => m.role === 'assistant');
  return lastAssistant?.content?.trim() ?? '（未入力）';
}
