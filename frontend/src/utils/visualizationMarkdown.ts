import type { DesignPrompt } from '../types';
import { getPhase4SlidesForVisualization } from './phase4Content';
import type { Project } from '../types';

/** デザインプロンプトの本文（画像生成用テキスト） */
function getDesignPromptBody(prompt: DesignPrompt | undefined): string {
  if (!prompt) return '';
  const text = (prompt.customPrompt ?? prompt.prompt ?? '').trim();
  return text || 'シンプルなビジネススライド';
}

/**
 * 主要な内容用マークダウン（フェーズ4のスライド文章のみ）。
 * ノートブック選択や外部ツールでの資料化に利用する想定。
 */
export function buildContentMarkdown(project: Project | null): string {
  const lines: string[] = [];
  const slides = getPhase4SlidesForVisualization(project);

  lines.push('# スライド文章（主要な内容）');
  lines.push('');
  lines.push(`プロジェクト: ${project?.name ?? '（不明）'}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  if (slides.length === 0) {
    lines.push('（フェーズ4でスライド文章を生成するとここに表示されます）');
    lines.push('');
  } else {
    for (const s of slides) {
      lines.push(`## スライド ${s.slideNumber}`);
      lines.push('');
      lines.push(s.content.trim());
      lines.push('');
    }
  }

  return lines.join('\n');
}

/**
 * デザイン用マークダウン（選択したデザインプロンプトの内容のみ）。
 */
export function buildDesignMarkdown(designPrompt: DesignPrompt | undefined): string {
  const lines: string[] = [];
  const promptName = designPrompt?.name ?? '（未選択）';
  const promptBody = getDesignPromptBody(designPrompt);

  lines.push('# デザインプロンプト');
  lines.push('');
  lines.push(`**${promptName}**`);
  lines.push('');
  if (promptBody) {
    lines.push('```');
    lines.push(promptBody);
    lines.push('```');
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * マークダウンをBlobにしてダウンロード用のURLを返す。呼び出し側で revokeObjectURL すること。
 */
export function createMarkdownDownloadBlob(
  markdown: string,
  filename: string
): { url: string; filename: string } {
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  return { url, filename };
}
