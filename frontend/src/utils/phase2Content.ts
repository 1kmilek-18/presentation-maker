import type { Project } from '../types';

/**
 * フェーズ3/4で参照する5W改善版テキストを返す。
 * phase2.output（構造化）が無い場合は、対話履歴の最終AI返答（改善版レビュー結果）を使う。
 */
export function getPhase2ContentForDownstream(project: Project | null): string {
  if (!project?.phase2) return '（未入力）';
  if (project.phase2.output) {
    return JSON.stringify(project.phase2.output, null, 2);
  }
  const lastAssistant = [...(project.phase2.messages ?? [])]
    .reverse()
    .find((m) => m.role === 'assistant');
  return lastAssistant?.content?.trim() ?? '（未入力）';
}
