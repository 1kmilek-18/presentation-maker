# Stitch MCP 設定

> **統合手順・トラブルシュート・新規プロジェクト用**: まず **`docs/MCP_SETUP.md`** を参照してください。このファイルは Stitch 用の簡易メモです。

## ⚠️ Windows で Cursor を起動している場合（WSL フォルダを開いているだけ）

**Cursor が読む MCP 設定は「Windows 側」のファイルです。**

- **編集すべきファイル**: `C:\Users\1kmilek\.cursor\mcp.json`  
  （`Win+R` → `%USERPROFILE%\.cursor` でフォルダを開けます。`.cursor` は隠しフォルダなので、エクスプローラーで「表示」→「隠しファイル」を有効にしてください。）
- WSL の `~/.cursor/mcp.json`（`/home/kmilek/.cursor/mcp.json`）を編集しても、**Windows の Cursor には反映されません**。
- このリポジトリの `docs/mcp-windows-stitch.json` の中身を、上記 **Windows の** `mcp.json` にマージするか、そのまま使ってください。既に他の MCP がある場合は、`mcpServers` に `stitch` を追加してください。

---

Cursor の MCP に Stitch を追加するには、以下を **Settings > MCP** または **Windows の** `%USERPROFILE%\.cursor\mcp.json` に追加してください。

```json
{
  "mcpServers": {
    "stitch": {
      "command": "npx",
      "args": ["-y", "stitch-mcp"],
      "env": {
        "GOOGLE_CLOUD_PROJECT": "YOUR_PROJECT_ID"
      }
    }
  }
}
```

**事前準備（GCP）:**

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud beta services mcp enable stitch.googleapis.com
gcloud auth application-default set-quota-project YOUR_PROJECT_ID
```

既存の `mcpServers` がある場合は、`stitch` キーを既存オブジェクトにマージしてください。

---

## Stitch だけ MCP がつながらない場合

他の MCP（musubix など）は動くが Stitch だけ接続できないときは、次の2点を確認してください。

### 1. 認証（Application Default Credentials）— いちばん多い原因

Stitch MCP は **Google のアプリケーションのデフォルト認証情報（ADC）** を使います。未設定や古いプロジェクトのままだと起動時に次のように失敗します。

- **`Failed to get access token`** / **`Authentication failed. Run: gcloud auth application-default login`**  
  → **Cursor で WSL のフォルダを開いているとき、MCP は WSL 上で動いていることがあります。** その場合は **Windows でログインしても効きません。** 次を **Cursor のターミナル（WSL）** で実行してください。

```bash
gcloud config set project presentation-maker-488115
gcloud auth application-default login
gcloud auth application-default set-quota-project presentation-maker-488115
```

ブラウザが開いたら、Stitch に使う Google アカウントでログインし、**Cursor を再起動**してから Stitch MCP を再接続してください。

- `Project ID not found` → 下記「2. 環境変数」を確認
- `Failed to get access token` / `Authentication failed. Run: gcloud auth application-default login` → **以下を実行**

**Cursor を WSL 上で使っている場合（ターミナルが WSL）:**

```bash
gcloud auth application-default login
gcloud config set project presentation-maker-488115
gcloud auth application-default set-quota-project presentation-maker-488115
```

**Cursor を Windows で起動し、WSL のフォルダを開いている場合:**

MCP は **Windows 側**で起動することがあります。その場合は **Windows の PowerShell または CMD** で次を実行してください（Windows に gcloud CLI をインストール済みである必要があります）。

```powershell
gcloud auth application-default login
gcloud config set project presentation-maker-488115
gcloud auth application-default set-quota-project presentation-maker-488115
```

実行後、**Cursor を再起動**するか、MCP 一覧で Stitch をオフ→オンにしてください。

### 2. 環境変数 GOOGLE_CLOUD_PROJECT

`~/.cursor/mcp.json` の `stitch` に `env.GOOGLE_CLOUD_PROJECT` が設定されているか確認してください。未設定だと `Project ID not found` になります。

```json
"stitch": {
  "command": "npx",
  "args": ["-y", "stitch-mcp"],
  "env": {
    "GOOGLE_CLOUD_PROJECT": "presentation-maker-488115"
  }
}
```

### 3. npx のパス（WSL で Cursor を使う場合）

musubix のように **npx のフルパス**を指定すると、Cursor が MCP を起動するときに同じ Node 環境が使われ、接続が安定することがあります。

```json
"stitch": {
  "command": "/home/kmilek/.nvm/versions/node/v20.20.0/bin/npx",
  "args": ["-y", "stitch-mcp"],
  "env": {
    "GOOGLE_CLOUD_PROJECT": "presentation-maker-488115"
  }
}
```

### 4. Stitch API の有効化

プロジェクトで Stitch API が有効になっているか確認してください。

- [Google Cloud Console](https://console.cloud.google.com/) → **API とサービス** → **ライブラリ** → 「Stitch API」で有効化  
- または: `gcloud services enable stitch.googleapis.com`（beta の場合は `gcloud beta services mcp enable stitch.googleapis.com`）
