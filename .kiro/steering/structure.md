# Structure — Presentation Builder

## ディレクトリ構成（要点）

```
presentation-maker/
├── docs/                    # 要求・ペルソナ・プロンプト
│   ├── REQUIREMENTS.md
│   ├── PERSONA_USECASE.md
│   ├── PROMPTS.md
│   └── SETUP_GUIDE.md
├── frontend/
│   └── src/
│       ├── components/      # layout, phase1〜4, visualization, pptx
│       ├── stores/         # projectStore（Zustand）
│       ├── services/       # claude.ts, supabase.ts, (gemini, pptx)
│       ├── types/          # index.ts（Project, 5W, Phase*, DesignPrompt 等）
│       ├── hooks/          # useClaudeAPI, useProject 等（必要に応じて）
│       └── App.tsx
├── supabase/
│   ├── migrations/         # projects, phase*_data, design_prompts, generated_files
│   └── seed.sql
├── .kiro/
│   ├── steering/           # product.md, tech.md, structure.md
│   └── specs/              # 機能別仕様（spec-init で生成）
└── .env                    # SUPABASE_ANON_KEY, VITE_CLAUDE_API_KEY, VITE_GEMINI_API_KEY
```

## 画面・ルート構成

- **ホーム** — プロジェクト一覧、新規作成、複製・開く
- **メイン作業** — ヘッダー（プロジェクト名・保存・履歴・設定）、サイドバー（フェーズ1〜4・資料化・PPTX変換）、メイン（現在フェーズのフォーム・対話履歴・プレビュー）
- **資料化** — デザインプロンプト選択、対象選択、出力形式、生成・プレビュー
- **PowerPoint変換** — 変換元一覧・並び替え、ファイル名、生成・ダウンロード

## データの流れ

- プロジェクト: フロントで Zustand + persist。Supabase 連携時は projects / phase*_data に保存・復元。
- フェーズ1→2→3→4 の入出力は Project 型の phase1〜phase4 に格納。Claude はプロンプトテンプレート（PROMPTS.md）の変数置換で呼び出し。
- 資料化: phase4 のスライド文章 + 選択した DesignPrompt → Gemini で画像生成 → generated_files にメタデータ保存。
- PPTX: 生成済み画像一覧を pptxgenjs で .pptx にまとめ、ダウンロード。

## 参照

- 詳細なデータ構造: `docs/REQUIREMENTS.md` Section 4、`frontend/src/types/index.ts`
- 画面遷移: `docs/REQUIREMENTS.md` Section 5
