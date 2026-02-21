# プロンプトテンプレート集

プレゼンテーション作成支援システムで使用するプロンプトテンプレートを管理します。

---

## フェーズ1: 5W初期案レビュー

- **役割:** ユーザーが入力した5Wを分析し、問題点・追加質問を表形式で出力する
- **変数:** `{{documentType}}`, `{{useCase}}`, `{{targetAudience}}`, `{{timeLimit}}`, `{{why}}`, `{{who}}`, `{{what}}`, `{{when}}`, `{{where}}`

指示の要点:
- 各5Wの要件（Why: 相手にどう動いてほしいか、Who: 具体的な人物像、What: So What? で絞り込み、When: 日時・時間、Where: 実施形式・制約）に照らしてレビュー
- 出力形式: 問題点（表）、追加情報の質問（表）

---

## フェーズ2: 5W改善版作成

- **変数:** `{{additionalInfo}}`, `{{why}}` 〜 `{{where}}`（元の5W）
- **出力形式:** 改善版5W（Why/Who/What/When/Where の見出し付き）

---

## フェーズ3: スライド構成案作成

- **変数:** `{{improvedFiveW}}`, `{{messageList}}`, `{{preferredStructure}}`
- **出力形式:**
  - スライド構成案: 表（No. / タイトル / 伝えたいこと / 必要な情報 / 情報の使い道・目的）
  - リサーチ用情報リスト: 社外情報・社内情報（知りたいこと・使い道）
- スライド1枚目は表紙、2枚目は目次とする

---

## フェーズ4: スライド文章生成（通常版・文章量多め版）

- **変数:** `{{improvedFiveW}}`, `{{slideStructure}}`, `{{factSheet}}`
- **出力定義:**
  - スライド1（表紙）: メインタイトル、サブタイトル、日付、提出者情報、使用場面、宛先
  - スライド2（目次）: アジェンダ
  - スライド3以降: スライドタイトル、スライドメッセージ、メインコンテンツ
- **スタイルガイド:** タイトルは簡潔・中立的、メッセージは主張を含む敬体、メインコンテンツは根拠・詳細。グラフは `[種類：内容]`、表はMarkdown形式。文章量多め版は各項目に2〜4文の補足、1スライド200〜300文字目安。

---

## デザインプロンプト例

- **シンプルビジネス:** 白背景、ネイビー、サンセリフ、左寄せ、余白多め。`{{slideContent}}` でスライド本文を渡す。
- **テック系:** ダーク背景、エレクトリックブルー・シアン、幾何学・ノード風。`{{slideContent}}`。
- **データ重視:** ライトグレー背景、ディープブルー・オレンジ、グリッド、数値強調。`{{slideContent}}`。

---

## 変数置換の実装（TypeScript）

```typescript
function replaceVariables(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}
```

実プロンプト本文は `frontend/public/prompts/` またはサービス層で保持し、上記変数で置換して Claude / Gemini に渡す。
