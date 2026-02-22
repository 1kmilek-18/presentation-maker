import type { Project } from '../types';

export interface SlideItemForVisualization {
  slideNumber: number;
  content: string;
}

/**
 * フェーズ4のスライド文章を資料化で使う形に整える。
 * - phase4.output がある場合はそれを使う（構造化データ）。
 * - ない場合は phase4.messages の最終AI返答を、スライド区切りで分割して返す。
 */
export function getPhase4SlidesForVisualization(project: Project | null): SlideItemForVisualization[] {
  const phase4 = project?.phase4;
  if (!phase4) return [];

  if (phase4.output && phase4.output.length > 0) {
    return phase4.output.map((s) => ({
      slideNumber: s.slideNumber,
      content: [s.title, s.message, s.mainContent].filter(Boolean).join('\n'),
    }));
  }

  const lastAssistant = [...(phase4.messages ?? [])]
    .reverse()
    .find((m) => m.role === 'assistant');
  const raw = lastAssistant?.content?.trim();
  if (!raw) return [];

  // "## スライド1" / "## スライド1:表紙" 形式（改行なし・コロン付きタイトル対応）
  const bySlideHeader = raw.split(/(?=\n##\s*スライド\s*\d+)/i).map((s) => s.trim()).filter(Boolean);
  if (bySlideHeader.length > 1) {
    return bySlideHeader.map((content, i) => ({ slideNumber: i + 1, content }));
  }

  // "## スライド1\n" の直後で区切る形式（従来）
  const byNewlineAfterNum = raw.split(/\n##\s*スライド\s*\d+\s*\n/i).map((s) => s.trim()).filter(Boolean);
  if (byNewlineAfterNum.length > 1) {
    return byNewlineAfterNum.map((content, i) => ({ slideNumber: i + 1, content }));
  }

  const byDivider = raw.split(/\n---\s*\n/).map((s) => s.trim()).filter(Boolean);
  if (byDivider.length > 1) {
    return byDivider.map((content, i) => ({ slideNumber: i + 1, content }));
  }

  const byH3 = raw.split(/\n###\s*\d+[\.．]\s*/).map((s) => s.trim()).filter(Boolean);
  if (byH3.length > 1) {
    return byH3.map((content, i) => ({ slideNumber: i + 1, content }));
  }

  return [{ slideNumber: 1, content: raw }];
}
