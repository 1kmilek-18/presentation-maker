// プロジェクト関連の型定義

export interface FiveWInput {
  why: string;
  who: string;
  what: string;
  when: string;
  where: string;
  documentType: string;
  useCase: string;
}

export interface FiveWImproved {
  why: string;
  who: string;
  what: string;
  when: string;
  where: string;
}

export interface Phase1Output {
  problems: { w: string; problem: string }[];
  questions: { w: string; question: string }[];
}

export interface SlideStructureItem {
  no: number;
  title: string;
  message: string;
  requiredInfo: string;
  purpose: string;
}

export interface ResearchItem {
  info: string;
  detail: string;
  purpose: string;
}

export interface Phase3Output {
  slides: SlideStructureItem[];
  researchList: {
    external: ResearchItem[];
    internal: ResearchItem[];
  };
}

export interface SlideContent {
  slideNumber: number;
  title: string;
  message?: string;
  mainContent: string;
  mainTitle?: string;
  subTitle?: string;
  date?: string;
  presenter?: string;
  occasion?: string;
}

/** デザインプロンプトのカテゴリ（要求定義 2.2.3 準拠） */
export type DesignCategory =
  | 'executive'   // 経営会議用
  | 'internal'    // 社内報告用
  | 'customer'    // 顧客提案用
  | 'technical'   // 技術発表用
  | 'other';

/** 構造化デザイン設定（要求定義 2.2.3） */
export interface DesignPromptDesign {
  colors: {
    background: string;
    primary: string;
    accent: string;
    text: string;
  };
  typography: {
    titleFont: string;
    bodyFont: string;
    titleSize: string;
  };
  layout: {
    alignment: 'left' | 'center';
    margins: 'wide' | 'normal' | 'narrow';
    gridStyle: string;
  };
  chartStyle: string;
  tone: string;
}

/** デザインプロンプト（要求定義 2.2.3・4.1 準拠。既存DB・簡易登録との互換のため拡張フィールドは任意） */
export interface DesignPrompt {
  id: string;
  name: string;
  category?: DesignCategory;
  description?: string;
  /** 構造化されたデザイン指示（資料化で一貫テイスト再現に使用） */
  design?: DesignPromptDesign;
  /** AI向け自由記述プロンプト */
  customPrompt?: string;
  referenceImages?: string[];
  sampleOutput?: string;
  createdAt?: Date;
  updatedAt?: Date;
  usageCount?: number;
  isFavorite?: boolean;
  /** 単一プロンプト文字列（design/customPrompt 未設定時や簡易登録で使用） */
  prompt?: string;
  thumbnail?: string;
}

export interface GeneratedFile {
  id: string;
  projectId: string;
  designPromptId: string;
  fileType: 'image' | 'pdf';
  filePath: string;
  slideNumber: number;
}

/** フェーズごとの対話履歴（AIレビュー・生成の往復） */
export interface PhaseMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  phase1?: {
    input: FiveWInput;
    output?: Phase1Output;
    messages?: PhaseMessage[];
  };
  phase2?: {
    input: string;
    output?: FiveWImproved;
    messages?: PhaseMessage[];
  };
  phase3?: {
    input: {
      messages: string[];
      preferredStructure?: string;
    };
    output?: Phase3Output;
    messages?: PhaseMessage[];
  };
  phase4?: {
    input: string;
    mode: 'normal' | 'verbose';
    output?: SlideContent[];
    messages?: PhaseMessage[];
  };
  visualization?: {
    designPromptId: string;
    files: GeneratedFile[];
  };
}
