# 資料化の点検結果と連携状況

## 現状の資料化フロー（実装済み）

- **入力**: フェーズ4のスライド文章生成結果（対話履歴の最終AI返答）＋ 選択したデザインプロンプト
- **画像生成**: **Gemini API**（`frontend/src/services/gemini.ts`）の `generateContent` で 1 スライドずつ画像生成
- **環境変数**: `VITE_GEMINI_API_KEY`（必須）、`VITE_GEMINI_IMAGE_MODEL`（任意・未指定時は `gemini-2.5-flash-image`＝Nano Banana）。API キー未設定時はプレースホルダー画像を返す
- **画像生成モデル**: デフォルトは **Nano Banana**（`gemini-2.5-flash-image`）。**Nano Banana Pro** を使う場合は `VITE_GEMINI_IMAGE_MODEL=gemini-3-pro-image-preview` を設定
- **接続確認**: 資料化画面の「Gemini 接続・モデル確認」ボタンで、API キーと画像モデルの利用可否を確認できる
- **保存**: 生成結果は `currentProject.visualization.files`（GeneratedFile[]）に保持され、Zustand persist / Supabase で永続化可能

## ノートブックLM・ナノバナナプロとの連携

**現時点では未実装です。**

- **ノートブックLM（NotebookLM）**: リポジトリ内に参照はありません。資料化の画像生成やコンテンツ取得に NotebookLM を呼び出すコードはありません。
- **ナノバナナプロ**: リポジトリ内に参照はありません。資料化パイプラインに組み込まれていません。

資料化は上記のとおり **Gemini API のみ** を使用しています。ノートブックLMやナノバナナプロと連携する場合は、以下が必要です。

1. 連携仕様の決定（どのタイミングでどの API を呼ぶか、データ形式など）
2. 対応するサービス層の実装（例: `services/notebooklm.ts` やナノバナナ用クライアント）
3. Visualization コンポーネントからの呼び出しと結果のマージ

## Stitch（MCP）について

- **Stitch MCP** は **UI デザイン支援**（Cursor と連携したデザイン生成）用の設定であり、**資料化のスライド画像生成フローとは別**です。
- 資料化の「画像を生成」ボタンが呼ぶのは **Gemini REST API**（`generativelanguage.googleapis.com`）であり、Stitch API ではありません。
- 接続手順: `docs/MCP_SETUP.md` を参照。

## 資料化がうまくいかないときの確認項目

1. **VITE_GEMINI_API_KEY** が `.env` に設定されているか（未設定ならプレースホルダー画像のみ）
2. フェーズ4で「スライド文章を生成」を実行し、対話履歴に結果があるか
3. デザインプロンプトを選択しているか
4. ブラウザコンソールに Gemini API エラーが出ていないか（403/429/500 など）

### 「API key not valid」が出る場合（400 API_KEY_INVALID）

- **正しいキーを用意する**: 資料化で使うのは **Generative Language API（Gemini）** 用のキーです。  
  [Google AI Studio](https://aistudio.google.com/apikey) で「Create API key」から発行したキーを使用してください（GCP の別サービス用キーでは動きません）。
- **.env の書き方**: `VITE_GEMINI_API_KEY=あなたのキー` の形にし、キーの前後に**余分な空白・改行・引用符を付けない**でください。
- **キー制限**: キーに「アプリケーションの制限」をかけている場合は、`http://localhost:5173` や `http://localhost:5174` を許可してください。
- 変更後はフロントエンドを再起動し、`frontend/.env` にも同じ内容があるか確認してください（ローカルで `npm run dev` する場合は `frontend/.env` を参照します）。

### 「Quota exceeded」「利用枠を超えました」が出る場合

- 無料枠のリクエスト数・トークン数の制限に達しています。エラーに「retry in 〇秒」と出ている場合は、表示された秒数ほど待ってから「画像を生成」を再実行してください。
- 利用状況の確認: [Rate limits（Gemini API）](https://ai.google.dev/gemini-api/docs/rate-limits)、[Usage monitoring](https://ai.dev/rate-limit)。プランや請求設定は Google AI Studio で確認できます。

### 「モデルが見つからない」／「not supported for generateContent」が出る場合

- 使用するモデルは **環境変数 `VITE_GEMINI_IMAGE_MODEL`** で指定できます（未指定時は `gemini-2.5-flash-image`＝Nano Banana）。
- エラーになる場合は、Google AI Studio の[モデル一覧](https://ai.google.dev/gemini-api/docs/models)で、`generateContent` および画像出力に対応したモデル名を確認し、`.env` に `VITE_GEMINI_IMAGE_MODEL=gemini-2.5-flash-image` または `gemini-3-pro-image-preview`（Nano Banana Pro）を設定して再起動してください。

### 「Model does not support the requested response modalities: text, image」が出る場合

- 現在指定しているモデルが**画像出力非対応**です。画像生成には **Nano Banana**（`gemini-2.5-flash-image`）または **Nano Banana Pro**（`gemini-3-pro-image-preview`）が必要です。
- `.env` に `VITE_GEMINI_IMAGE_MODEL=gemini-2.5-flash-image` を追加し、フロントエンドを再起動してください。資料化画面の「Gemini 接続・モデル確認」で、接続とモデル利用可否を確認できます。
