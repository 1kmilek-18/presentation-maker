# MCP（Stitch）セットアップ — プロジェクト共通

## 参照ドキュメント

- **MCP の接続・トラブルシュートはすべて** `docs/MCP_SETUP.md` に集約している。
- 別プロジェクトを立ち上げたときや、新規プロジェクトで MCP（Stitch）を最速でつなぐときは、必ずこのドキュメントを参照する。

## 新規プロジェクト・別プロジェクトで MCP をつなぐとき

1. **`docs/MCP_SETUP.md` を開き、「1. クイックスタート」に従う。**
2. そのプロジェクトのルートで、次を実行する（GCP プロジェクト ID はそのプロジェクト用のものに置き換える）:
   ```bash
   GOOGLE_CLOUD_PROJECT=そのプロジェクトのGCP_ID ./scripts/setup-mcp-stitch.sh
   ```
   - スクリプトが無い場合は、`docs/MCP_SETUP.md` の「5. Stitch MCP の安定化」に従い、手動で stitch-mcp のインストール・パッチ・ラッパーを用意する。
3. **`docs/MCP_SETUP.md` の「2. Cursor の MCP 設定」** に従い、**Windows** の `%USERPROFILE%\.cursor\mcp.json`（および必要なら WSL の `~/.cursor/mcp.json`）に、**ラッパースクリプト経由**の Stitch 設定を追加する。`args` には **そのプロジェクトの** `scripts/run-stitch-mcp.sh` の絶対パスを指定する。
4. **「4. 認証（ADC）」** をまだ実行していない場合は、**WSL** で `gcloud auth application-default login` と `set-quota-project` を実行する。
5. Cursor を再起動し、Settings > MCP で Stitch がつながるか確認する。

## このリポジトリ（presentation-maker）の場合

- GCP プロジェクト ID: `presentation-maker-488115`
- ラッパー: `scripts/run-stitch-mcp.sh`（`setup-mcp-stitch.sh` で再生成してもよい）
- 設定の詳細・トラブルシュート: `docs/MCP_SETUP.md`

## AI エージェント向け

- ユーザーが「別プロジェクトで MCP をつなぎたい」「新規プロジェクトで MCP を有効にしたい」と言った場合、または新規プロジェクトの初期化時に MCP 設定を行う場合:
  1. `docs/MCP_SETUP.md` を参照する。
  2. そのプロジェクトに `scripts/setup-mcp-stitch.sh` がある場合は、`GOOGLE_CLOUD_PROJECT=<そのプロジェクトのGCP_ID> ./scripts/setup-mcp-stitch.sh` を実行する。スクリプトが無い場合は、`docs/MCP_SETUP.md` の手順に従い、必要なファイル（ラッパー・パッチ）を用意する。
  3. ユーザーに、`mcp.json` に追加する Stitch の設定（ラッパーの絶対パス）を案内する。必要なら Windows の `mcp.json` を直接編集する（パスが分かる場合）。
