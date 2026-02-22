# Presentation Builder

WSL2 + Docker + Supabase + cc-sdd + Stitch MCP を用いたプレゼン資料作成アプリの初期セットアップ済みプロジェクトです。

## 実行環境

- **フロントエンド**: React + TypeScript + Vite（Docker またはローカル）
- **DB**: Supabase（Self-hosted、CLI 経由）
- **開発手法**: cc-sdd (Spec-Driven Development)
- **UIデザイン**: Google Stitch (MCP連携)

## クイックスタート

### 1. 環境変数

プロジェクトルートの `.env` を編集し、以下を設定してください。

- `SUPABASE_ANON_KEY`: `npx supabase start` 実行後に表示される **anon key** をコピー
- `CLAUDE_API_KEY`: Claude API キー（任意）
- `GEMINI_API_KEY`: Gemini API キー（任意）

### 2. Supabase 起動とマイグレーション

```bash
# Supabase 起動（初回はイメージ取得で時間がかかります）
npx supabase start

# 表示された anon key を .env の SUPABASE_ANON_KEY に設定

# マイグレーション適用
npx supabase db reset
```

### 3. フロントエンド起動

**Docker の場合:**

```bash
docker compose up -d --build
# ブラウザで http://localhost:5173
```

**ローカルの場合:**

```bash
cd frontend
cp ../.env .env  # 必要に応じて VITE_* を frontend 用に用意
npm run dev
# ブラウザで http://localhost:5173
```

### 4. 動作確認

- フロントエンド: http://localhost:5173
- Supabase Studio: http://localhost:54323

## プロジェクト構成

- `frontend/` - React + Vite アプリ（Tailwind CSS, Zustand, Supabase クライアント）
- `supabase/` - 設定とマイグレーション
- `.kiro/` - cc-sdd の仕様・ステアリング
- `.cursor/` - Cursor 用コマンド・ルール
- `docs/` - SETUP_GUIDE.md, **MCP_SETUP.md**（MCP/Stitch の接続はここ）, MCP_STITCH_CONFIG.md, **VIZ_STATUS.md**（資料化の点検・ノートブックLM/ナノバナナ連携状況）など

## 次のステップ

1. **ステアリング作成**: Cursor で `/kiro:steering` を実行
2. **Stitch MCP**: **`docs/MCP_SETUP.md`** を参照（最速でつなぐ手順・新規プロジェクト用スクリプト `scripts/setup-mcp-stitch.sh` あり）
3. **機能開発**: `/kiro:spec-init 5W壁打ちによる骨子作成機能` から cc-sdd ワークフローを開始

詳細は `docs/SETUP_GUIDE.md` を参照してください。
