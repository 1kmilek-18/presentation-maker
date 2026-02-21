# Requirements Document

## Introduction

本ドキュメントは、プレゼンテーション骨子作成・資料化・PPTX変換の一貫フロー（Presentation Builder のコア機能）に対する要求を定義する。5W1Hに基づく壁打ちで骨子を組み、AIで資料化し、PowerPointとして出力するまでの振る舞いを検証可能な形で記述する。

## Project Description (Input)

プレゼンテーション骨子作成・資料化・PPTX変換の一貫フローを実現する機能。5W1Hフレームワークを活用した壁打ちで骨子を体系的に作り、AIによる資料化・PowerPoint変換まで一貫して行う個人向けWebアプリケーション（Presentation Builder）のコアフローとする。

- **壁打ち・骨子作成（4フェーズ）**: 5W初期案レビュー → 5W改善版 → スライド構成案 → スライド文章生成（Claude API）
- **資料化**: 骨子をデザインプロンプトに基づき画像/PDF生成（Gemini API）
- **デザインプロンプト管理**: カテゴリ・色・レイアウト・自由記述を登録し再利用
- **PowerPoint変換**: 生成画像を .pptx に変換してダウンロード（pptxgenjs）

ターゲット: 経営会議・部内会議・顧客提案向けのプレゼン・報告資料の叩き台を30分以内で作成し、上司レビューを早期に受け手戻りを最小化する。同じデザインテイストの資料を繰り返し作成できるようにする。

## Requirements

### Requirement 1: プロジェクト・作業フロー管理

**Objective:** 利用者として、プロジェクトの一覧・新規作成・複製・開く・保存ができるようにしたい。作業の切れ目で保存し、続きから再開できるようにするため。

#### Acceptance Criteria

1. When 利用者がホーム画面にいる, the Presentation Builder shall プロジェクト一覧を表示する。
2. When 利用者が新規作成を選択する, the Presentation Builder shall 新規プロジェクトを作成しメイン作業画面に遷移する。
3. When 利用者が既存プロジェクトを開く, the Presentation Builder shall そのプロジェクトのデータを読み込みメイン作業画面を表示する。
4. When 利用者がプロジェクトを複製する, the Presentation Builder shall 複製された新規プロジェクトを作成し一覧に追加する。
5. When 利用者が保存を実行する, the Presentation Builder shall 現在のプロジェクト状態を永続化する（ローカルおよび Supabase 連携時はリモート）。
6. The Presentation Builder shall メイン作業画面でヘッダーにプロジェクト名・保存・履歴・設定へのアクセスを提供する。
7. The Presentation Builder shall サイドバーでフェーズ1〜4・資料化・PPTX変換へのナビゲーションを提供する。

### Requirement 2: 壁打ち・骨子作成（4フェーズ）

**Objective:** 利用者として、5W1Hに沿った4段階の壁打ちで骨子からスライド文章まで一貫して作成したい。考えると作るを分離して手戻りを減らすため。

#### Acceptance Criteria

1. When 利用者がフェーズ1を選択する, the Presentation Builder shall 5W初期案の入力フォームとClaudeとの対話履歴・プレビューを表示する。
2. When 利用者がフェーズ1でAIレビューを要求する, the Presentation Builder shall 5W初期案をClaude APIに送信しレビュー結果を対話履歴に追加する。
3. When 利用者がフェーズ2を選択する, the Presentation Builder shall 5W改善版の入力と対話履歴・プレビューを表示する。
4. When 利用者がフェーズ2で改善版レビューを要求する, the Presentation Builder shall 5W改善版をClaude APIに送信し結果を対話履歴に追加する。
5. When 利用者がフェーズ3を選択する, the Presentation Builder shall スライド構成案の入力と対話履歴・プレビューを表示する。
6. When 利用者がフェーズ3で構成案生成を要求する, the Presentation Builder shall 5W改善版等をClaude APIに送信しスライド構成案を対話履歴に追加する。
7. When 利用者がフェーズ4を選択する, the Presentation Builder shall スライド文章の入力と対話履歴・プレビューを表示する。
8. When 利用者がフェーズ4でスライド文章生成を要求する, the Presentation Builder shall 構成案等をClaude APIに送信しスライド文章を対話履歴に追加する。
9. The Presentation Builder shall 各フェーズの入出力を Project の phase1〜phase4 に格納し、次フェーズで参照可能にする。
10. While Claude APIの呼び出しが処理中である, the Presentation Builder shall ローディング表示等で処理中であることを示す。
11. If Claude APIがエラーを返す, the Presentation Builder shall 利用者にエラー内容を通知する。

### Requirement 3: デザインプロンプト管理

**Objective:** 利用者として、資料化で使うデザインプロンプトをカテゴリ・色・レイアウト・自由記述で登録・再利用したい。同じデザインテイストの資料を繰り返し作るため。

#### Acceptance Criteria

1. When 利用者がデザインプロンプトを登録する, the Presentation Builder shall カテゴリ・色・レイアウト・自由記述等の項目を保存する。
2. When 利用者がデザインプロンプト一覧を参照する, the Presentation Builder shall 登録済みプロンプトの一覧を表示する。
3. When 利用者がデザインプロンプトを選択する（資料化時）, the Presentation Builder shall そのプロンプトを資料生成に利用可能な状態にする。
4. The Presentation Builder shall デザインプロンプトを design_prompts 等の永続化層に保存し、Supabase 連携時はリモートと同期する。
5. Where デザインプロンプトが編集可能である, the Presentation Builder shall 既存プロンプトの更新と削除を可能にする。

### Requirement 4: 資料化（画像/PDF生成）

**Objective:** 利用者として、骨子（フェーズ4のスライド文章）とデザインプロンプトからスライド画像を生成したい。Gemini APIで資料化しプレビュー・保存できるようにするため。

#### Acceptance Criteria

1. When 利用者が資料化画面に移動する, the Presentation Builder shall デザインプロンプト選択・対象スライド選択・出力形式・生成実行を提供する。
2. When 利用者が資料生成を実行する, the Presentation Builder shall 選択したスライド文章とデザインプロンプトに基づき Gemini API で画像を生成する。
3. When 資料生成が完了する, the Presentation Builder shall 生成結果をプレビュー表示し、generated_files にメタデータを保存する。
4. While 資料生成が処理中である, the Presentation Builder shall 処理中であることを表示する。
5. If Gemini APIがエラーを返す, the Presentation Builder shall 利用者にエラー内容を通知する。
6. The Presentation Builder shall 生成画像を永続化し、PPTX変換で参照可能にする。

### Requirement 5: PowerPoint変換・ダウンロード

**Objective:** 利用者として、生成済み画像を .pptx にまとめてダウンロードしたい。そのまま編集・共有できる形で受け取るため。

#### Acceptance Criteria

1. When 利用者がPPTX変換画面に移動する, the Presentation Builder shall 変換対象となる生成済み画像の一覧を表示する。
2. When 利用者が一覧の並び替えを行う, the Presentation Builder shall スライド順を反映した状態で保持する。
3. When 利用者がファイル名を指定する, the Presentation Builder shall その名前を出力 .pptx のファイル名に利用する。
4. When 利用者がPPTX生成を実行する, the Presentation Builder shall 生成済み画像を pptxgenjs 等で .pptx にまとめる。
5. When PPTX生成が完了する, the Presentation Builder shall 利用者が .pptx をダウンロードできるようにする。
6. If 変換対象が0件である, the Presentation Builder shall 実行不可であることを示し、対象を追加するよう案内する。

### Requirement 6: データ永続化・整合性

**Objective:** 利用者として、プロジェクトと生成物がローカルまたはSupabaseで失われず、再開時も同じ状態で使いたい。

#### Acceptance Criteria

1. The Presentation Builder shall プロジェクト状態を Zustand（persist）でローカルに永続化する。
2. Where Supabase が利用可能である, the Presentation Builder shall プロジェクトおよび phase1_data〜phase4_data を Supabase と同期する。
3. The Presentation Builder shall デザインプロンプトと生成ファイルメタデータを永続化層に保存する。
4. When 利用者がプロジェクトを開く, the Presentation Builder shall 永続化されたデータから一貫した状態を復元する。
