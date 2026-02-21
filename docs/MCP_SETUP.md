# MCP セットアップ — 最速でつなぐ

別プロジェクトを立ち上げたときや、新規プロジェクトで MCP（とくに Stitch）を最速で紐づけるための手順とトラブルシュートをまとめています。

---

## 1. クイックスタート（新規・別プロジェクト）

### 1.1 このリポジトリをベースにする場合

プロジェクトルートで次を実行する（**GCP プロジェクト ID は各自の値に置き換え**）:

```bash
GOOGLE_CLOUD_PROJECT=あなたのGCPプロジェクトID ./scripts/setup-mcp-stitch.sh
```

続いて **「2. Cursor の MCP 設定」** で `mcp.json` を更新する。

### 1.2 ゼロから用意する場合

1. **GCP 側の準備** … 「3. GCP 事前準備」を実行
2. **WSL で ADC を取得** … 「4. 認証（ADC）」を実行
3. **Stitch 用のスクリプトとパッチ** … 「5. Stitch MCP の安定化（必須）」を実行
4. **Cursor の MCP 設定** … 「2. Cursor の MCP 設定」を実行

---

## 2. Cursor の MCP 設定

### 2.1 どちらの mcp.json を編集するか

| Cursor の起動方法 | 編集するファイル |
|-------------------|------------------|
| **Windows で起動し、WSL のフォルダを開いている** | **Windows**: `C:\Users\<あなたのユーザー名>\.cursor\mcp.json` |
| **WSL（Linux）上で Cursor を実行している** | **WSL**: `~/.cursor/mcp.json`（`/home/<ユーザー>/.cursor/mcp.json`） |

- **重要**: WSL のフォルダを Windows の Cursor で開いているとき、**MCP プロセスは WSL 上で動く**ことが多いです。その場合でも、Cursor が **読みに使う設定** は **Windows の** `mcp.json` のことがあります。両方に同じ Stitch 設定を入れておくと安全です。
- Windows の `.cursor` は隠しフォルダです。`Win+R` → `%USERPROFILE%\.cursor` で開けます。

### 2.2 Stitch 用の推奨設定（ラッパー経由）

**npx 直叩きではなく、ラッパースクリプト経由で起動する** と、gcloud の PATH・タイムアウト問題を避けられます。

- プロジェクトに `scripts/run-stitch-mcp.sh` と `scripts/setup-mcp-stitch.sh` を用意した場合の例です。
- **`<PROJECT_ROOT>`** はそのプロジェクトのルートの絶対パス（例: `/home/kmilek/dev-env/新プロジェクト名`）に置き換えてください。

```json
"stitch": {
  "command": "/bin/bash",
  "args": ["<PROJECT_ROOT>/scripts/run-stitch-mcp.sh"]
}
```

例（このリポジトリの場合）:

```json
"stitch": {
  "command": "/bin/bash",
  "args": ["/home/kmilek/dev-env/presentation-maker/scripts/run-stitch-mcp.sh"]
}
```

- **Windows の** `mcp.json` に書くときも、**WSL の絶対パス**で指定します（MCP が WSL 上で動くため）。
- 既存の `mcpServers` がある場合は、上記 `stitch` をその中にマージしてください。

### 2.3 設定後

- **Cursor を一度終了してから起動し直す**（設定の再読み込みのため）。
- **Settings > MCP** で Stitch が有効になっているか確認する。

---

## 3. GCP 事前準備

Stitch 用の GCP プロジェクトで次を実行する（**YOUR_PROJECT_ID** を実際のプロジェクト ID に置き換え）:

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud services enable stitch.googleapis.com
# または（beta の場合）: gcloud beta services mcp enable stitch.googleapis.com
gcloud auth application-default set-quota-project YOUR_PROJECT_ID
```

- [Google Cloud Console](https://console.cloud.google.com/) → **API とサービス** → **ライブラリ** → 「Stitch API」で有効化してもよい。

---

## 4. 認証（Application Default Credentials / ADC）

Stitch MCP は **gcloud の Application Default Credentials** でトークンを取ります。**MCP が WSL 上で動くため、WSL 側で ADC を取得する必要があります。**

### 4.1 実行場所

- **Cursor のターミナル**（プロジェクトを開いた状態）が WSL なら、そのターミナルで実行する。
- または WSL の bash を開いて実行する。

### 4.2 コマンド

```bash
gcloud config set project YOUR_PROJECT_ID
gcloud auth application-default login
gcloud auth application-default set-quota-project YOUR_PROJECT_ID
```

- ブラウザが開いたら、Stitch に使う Google アカウントでログインする。
- 完了後、**Cursor を再起動**してから Stitch MCP を再接続する。

### 4.3 注意

- **Windows の PowerShell でだけ** `gcloud auth application-default login` を実行しても、**WSL 上で動く MCP には効きません。** WSL で必ず実行する。

---

## 5. Stitch MCP の安定化（必須）

### 5.1 問題の要点

- stitch-mcp は内部で **`gcloud auth application-default print-access-token`** を実行する。
- このコマンドは **10 秒以上かかることがある** が、公式パッケージの **gcloud 呼び出しのタイムアウトは 10 秒** のため、しばしば「Failed to get access token」で落ちる。
- また、Cursor から起動したプロセスには **PATH に gcloud が入っていない** ことがある。

### 5.2 推奨: ローカルパッチ + ラッパースクリプト

1. **stitch-mcp をプロジェクトにローカルインストール**し、gcloud のタイムアウトだけ **60 秒** に延長する。
2. **ラッパースクリプト**（`scripts/run-stitch-mcp.sh`）で、`HOME`・`PATH`・`GOOGLE_CLOUD_PROJECT` を設定してから **そのローカル版** を起動する。

これを行うのが **`scripts/setup-mcp-stitch.sh`** です。新規・別プロジェクトでは、まずこのスクリプトを実行してください（「1. クイックスタート」参照）。

### 5.3 手動で行う場合

```bash
# プロジェクトルートで
npm install stitch-mcp --save-dev
```

- `node_modules/stitch-mcp/index.js` の  
  `timeout: 10000, // 10s timeout for CLI commands`  
  を  
  `timeout: 60000, // 60s timeout for CLI commands`  
  に変更する。
- `scripts/run-stitch-mcp.sh` を用意し、中で `HOME`・`PATH`（gcloud の bin を含む）・`GOOGLE_CLOUD_PROJECT` を export したうえで `npx stitch-mcp` を実行する（`run-stitch-mcp.sh` の例はこのリポジトリの `scripts/run-stitch-mcp.sh` を参照）。

---

## 6. トラブルシュート

### 6.1 「Project ID not found」

- `mcp.json` の Stitch 用 `env.GOOGLE_CLOUD_PROJECT` が正しいか確認する。
- ラッパーを使っている場合は、ラッパー内の `GOOGLE_CLOUD_PROJECT` のデフォルト値、または `setup-mcp-stitch.sh` に渡した値が正しいか確認する。

### 6.2 「Failed to get access token」/「Authentication failed. Run: gcloud auth application-default login」

- **WSL で** `gcloud auth application-default login` と `set-quota-project` を実行したか確認する（「4. 認証」）。
- ラッパースクリプトで **gcloud の bin が PATH に入っているか**、**HOME が WSL のホームか** を確認する。
- **タイムアウト延長**（60 秒）をあてたローカル stitch-mcp を使っているか確認する（「5. Stitch MCP の安定化」）。

### 6.3 Stitch だけつながらない（他 MCP は動く）

- **Settings > MCP** の Stitch の **「Show Output」** を開き、ログを確認する。
- ログに `(linux)` と出ていれば、プロセスは WSL 上で動いている → WSL の ADC とラッパー（PATH/HOME）を確認する。
- 編集したのが **Windows の** `mcp.json` か **WSL の** `mcp.json` か、どちらを Cursor が読んでいるか整理する（「2.1」）。

### 6.4 環境差（別マシン・別ユーザー）

- ラッパー内の **gcloud のパス**（例: `/mnt/c/Users/1kmilek/AppData/Local/...`）と **HOME** は環境ごとに変わるため、必要に応じて `scripts/run-stitch-mcp.sh` を編集するか、`setup-mcp-stitch.sh` で渡す env を変える。
- このリポジトリの `run-stitch-mcp.sh` は、**presentation-maker** と現在のユーザー環境用の例です。他プロジェクトでは `setup-mcp-stitch.sh` で生成されるラッパーを使うか、パスを書き換えて使ってください。

---

## 7. 新規プロジェクト用チェックリスト

- [ ] GCP でプロジェクトを作成し、Stitch API を有効化した（「3. GCP 事前準備」）
- [ ] WSL で `gcloud auth application-default login` と `set-quota-project` を実行した（「4. 認証」）
- [ ] プロジェクトに `scripts/setup-mcp-stitch.sh` を置き、`GOOGLE_CLOUD_PROJECT=... ./scripts/setup-mcp-stitch.sh` を実行した（「1.1」）
- [ ] Windows の `%USERPROFILE%\.cursor\mcp.json`（および必要なら WSL の `~/.cursor/mcp.json`）に、**ラッパー経由の Stitch 設定** を追加した（「2.2」）。`args` のパスは **そのプロジェクトのルート** に合わせた
- [ ] Cursor を再起動し、**Settings > MCP** で Stitch が有効・接続できることを確認した

---

## 8. 参照

- Stitch のみの簡易メモ: `docs/MCP_STITCH_CONFIG.md`
- このリポジトリのラッパー例: `scripts/run-stitch-mcp.sh`
- 新規プロジェクト用セットアップ: `scripts/setup-mcp-stitch.sh`
