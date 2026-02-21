# Tech Stack — Presentation Builder

## 開発手法・環境

| 項目 | 技術 |
|------|------|
| 開発手法 | cc-sdd (Spec-Driven Development)、Kiroスタイルコマンド |
| IDE | Cursor |
| UIデザイン支援 | Google Stitch + MCP連携（任意） |

## フロントエンド

- **React** + **TypeScript** + **Vite**
- **Tailwind CSS** でスタイル
- **Zustand**（persist）でプロジェクト状態・ローカル永続化
- ルーティング: React Router（必要に応じて導入）

## バックエンド・データ

- **Supabase**（Self-hosted via CLI）
  - PostgreSQL（projects, phase1_data 〜 phase4_data, design_prompts, generated_files）
  - 認証は個人利用のため未使用可
- 環境変数: `SUPABASE_ANON_KEY`（ルート .env）、フロントは `VITE_*` で利用

## AI API

- **Claude API (Anthropic)** — 壁打ち・骨子作成（フェーズ1〜4）。`frontend/src/services/claude.ts` で呼び出し。環境変数: `VITE_CLAUDE_API_KEY`
- **Gemini API** — 資料化（スライド画像生成）。環境変数: `VITE_GEMINI_API_KEY`

## インフラ・実行環境

- **Docker** + **Docker Compose**（フロント開発サーバー・Supabase CLI 利用）
- **WSL2 (Ubuntu)** on Windows を想定

## 主要パス

- フロント: `frontend/src/`（components, stores, services, types）
- Supabase: `supabase/migrations/`, `supabase/seed.sql`
- 仕様・ステアリング: `.kiro/specs/`, `.kiro/steering/`
- ドキュメント: `docs/`
