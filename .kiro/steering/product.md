# Product Overview — Presentation Builder

5W1Hフレームワークを活用した壁打ちでプレゼンテーションの骨子を体系的に作り、AIによる資料化・PowerPoint変換まで一貫して行う個人向けWebアプリケーション。

## Core Capabilities

1. **壁打ち・骨子作成（4フェーズ）** — 5W初期案レビュー → 5W改善版 → スライド構成案 → スライド文章生成（Claude API）
2. **資料化** — 骨子をデザインプロンプトに基づき画像/PDF生成（Gemini API）
3. **デザインプロンプト管理** — カテゴリ・色・レイアウト・自由記述を登録し再利用
4. **PowerPoint変換** — 生成画像を .pptx に変換してダウンロード（pptxgenjs）

## Target Use Cases

- 経営会議・部内会議・顧客提案向けのプレゼン・報告資料の叩き台を30分以内で作成
- 上司レビューを早期に受け、手戻りを最小化
- 同じデザインテイストの資料を繰り返し作成

## Value Proposition

「考える」と「作る」を分離し、最速でMVP（骨子）を作成。上司レビューを早期に受けられる状態にすることで手戻りを最小化する。

## 参照ドキュメント

- 要求定義: `docs/REQUIREMENTS.md`
- ペルソナ・ユースケース: `docs/PERSONA_USECASE.md`
- プロンプト集: `docs/PROMPTS.md`
