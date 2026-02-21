import PptxGenJS from 'pptxgenjs';
import type { GeneratedFile } from '../types';

export interface SlideImage {
  slideNumber: number;
  url: string;
}

/**
 * 画像URL一覧とファイル名から .pptx を生成し、Blob を返す。
 * url は data URL または http(s) URL。
 */
export async function buildPptx(
  slides: SlideImage[],
  fileName: string
): Promise<Blob> {
  const pptx = new PptxGenJS();
  pptx.author = 'Presentation Builder';
  pptx.title = fileName.replace(/\.pptx$/i, '');

  for (const slide of slides.sort((a, b) => a.slideNumber - b.slideNumber)) {
    const slideLayout = pptx.addSlide();
    try {
      await slideLayout.addImage({
        path: slide.url,
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 5.625,
      });
    } catch {
      slideLayout.addText(`スライド ${slide.slideNumber}`, {
        x: 0.5,
        y: 2.5,
        w: 9,
        h: 1,
        align: 'center',
        fontSize: 18,
      });
    }
  }

  const blob = await pptx.write({ outputType: 'blob' });
  return blob as Blob;
}

/**
 * GeneratedFile[] と filePath から URL を解決する。
 * filePath が data URL の場合はそのまま、それ以外は project に紐づくストレージ等から取得する想定。
 * 今回は filePath をそのまま url として渡す（data URL または blob URL を保存している前提）。
 */
export function generatedFilesToSlideImages(files: GeneratedFile[]): SlideImage[] {
  return files.map((f) => ({
    slideNumber: f.slideNumber,
    url: f.filePath,
  }));
}
