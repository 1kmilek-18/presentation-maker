# Design Document — プレゼンテーション骨子作成・資料化・PPTX変換の一貫フロー

---

**Purpose**: 実装者間で解釈のぶれを防ぎ、一貫した実装を可能にするための設計詳細を提供する。

**Approach**: 実装判断に直結する必須セクションに絞り、図・表を多用する。本機能の複雑度に合わせて詳細度を調整する。

---

## Overview

本機能は、Presentation Builder のコアフローである「骨子作成 → 資料化 → PPTX変換」を一貫して実現する。利用者はホームでプロジェクトを管理し、メイン作業画面で4フェーズの壁打ち（5W初期案・改善版・スライド構成案・スライド文章）を進め、資料化画面でデザインプロンプトとスライド文章から画像を生成し、PPTX変換画面で .pptx をダウンロードする。

**Users**: 個人利用者（経営会議・部内会議・顧客提案向けのプレゼン・報告資料の叩き台を30分以内で作成したい利用者）が、壁打ち・資料化・PPTX変換の一連のワークフローで利用する。

**Impact**: 既存のフロント（React/Zustand）、Supabase、Claude/Gemini 連携を前提に、画面・コンポーネント・サービス・データモデルの責務とインターフェースを明確化する。新規画面やサービス層の追加・既存拡張により、要求 1〜6 を満たす。

### Goals

- プロジェクトの一覧・新規・複製・開く・保存と、メイン作業画面（ヘッダー・サイドバー）の提供（Req 1）
- 4フェーズの壁打ち（5W→改善版→構成案→スライド文章）の UI と Claude API 連携、対話履歴・プレビュー表示（Req 2）
- デザインプロンプトの登録・一覧・選択・編集・削除と永続化（Req 3）
- 資料化画面でのプロンプト選択・対象選択・Gemini による画像生成・プレビュー・generated_files 保存（Req 4）
- PPTX変換画面での一覧・並び替え・ファイル名指定・pptx 生成・ダウンロード（Req 5）
- Zustand persist と Supabase 連携によるプロジェクト・phase データ・デザインプロンプト・生成ファイルメタデータの永続化と復元（Req 6）

### Non-Goals

- 認証・多テナント対応（個人利用のため未使用可とする）
- リアルタイム共同編集
- 本設計範囲外の将来機能（例: テンプレートマーケット）の詳細

---

## Architecture

### Architecture Pattern & Boundary Map

- **Selected pattern**: フロント中心 SPA + 外部 API（Claude, Gemini）と BaaS（Supabase）。状態は Zustand（persist）で保持し、Supabase 連携時は projects / phase*_data / design_prompts / generated_files と同期。
- **Domain boundaries**: (1) プロジェクト・フェーズ管理（ホーム・メイン作業・ルーティング）、(2) 壁打ち（Claude サービス・フェーズ UI）、(3) デザインプロンプト管理、(4) 資料化（Gemini サービス・ビジュアル UI）、(5) PPTX 変換（pptxgenjs・ダウンロード）。
- **Steering compliance**: React + TypeScript + Vite、Zustand persist、Supabase、Claude/Gemini は tech.md に準拠。

```mermaid
graph TB
  subgraph Frontend
    Home[Home]
    Main[MainWork]
    Phase1to4[Phase1 Phase2 Phase3 Phase4]
    DesignPrompts[DesignPrompt Management]
    Visualization[Visualization]
    PPTX[PPTX Export]
    Store[projectStore]
  end
  subgraph Services
    Claude[claude service]
    SupabaseSvc[supabase service]
    Gemini[gemini service]
    PptxGen[pptx service]
  end
  subgraph External
    ClaudeAPI[Claude API]
    GeminiAPI[Gemini API]
    SupabaseDB[(Supabase)]
  end
  Home --> Store
  Main --> Store
  Main --> Phase1to4
  Phase1to4 --> Claude
  Claude --> ClaudeAPI
  DesignPrompts --> SupabaseSvc
  Visualization --> Gemini
  Gemini --> GeminiAPI
  Visualization --> SupabaseSvc
  PPTX --> PptxGen
  PPTX --> Store
  SupabaseSvc --> SupabaseDB
```

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Frontend | React, TypeScript, Vite | SPA UI、ルーティング、状態表示 | structure.md 準拠 |
| State | Zustand + persist | プロジェクト一覧・現在プロジェクト・phase1〜4 の保持と永続化 | 1.1〜1.7, 6.1 |
| Backend / Data | Supabase (PostgreSQL) | projects, phase*_data, design_prompts, generated_files | 6.2, 6.3 |
| AI | Claude API | フェーズ1〜4 の壁打ち・レビュー・構成案・スライド文章 | 2.x |
| AI | Gemini API | 資料化（スライド画像生成） | 4.x |
| Library | pptxgenjs | .pptx 生成・ダウンロード | 5.4, 5.5 |
| Styling | Tailwind CSS | レイアウト・コンポーネント見た目 | 既存 |

---

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
|-------------|---------|------------|------------|-------|
| 1.1〜1.7 | プロジェクト・作業フロー管理 | Home, MainWork (Header, Sidebar), projectStore, routing | ProjectStore, navigation | 一覧表示、新規/複製/開く/保存 |
| 2.1〜2.11 | 壁打ち・骨子作成 | Phase1〜4 UI, claude service, projectStore | ClaudeService, Project phase1〜4 | フェーズ選択→入力→API→履歴追加 |
| 3.1〜3.5 | デザインプロンプト管理 | DesignPrompt CRUD UI, supabase service | DesignPrompt type, design_prompts table | 登録/一覧/選択/更新/削除 |
| 4.1〜4.6 | 資料化 | Visualization UI, gemini service, supabase | GeminiService, GeneratedFile | プロンプト選択→生成→プレビュー→保存 |
| 5.1〜5.6 | PPTX変換・ダウンロード | PPTX UI, pptx service | PptxService | 一覧→並び替え→ファイル名→生成→DL |
| 6.1〜6.4 | データ永続化・整合性 | projectStore (persist), supabase service | Project, phase*_data, design_prompts, generated_files | 保存・同期・復元 |

---

## System Flows

### メイン作業フロー（フェーズ1→4）

```mermaid
sequenceDiagram
  participant User
  participant UI
  participant Store
  participant Claude
  User->>UI: フェーズ選択・入力
  UI->>Store: setPhase*Input / 既存 output 参照
  User->>UI: AI レビュー/生成要求
  UI->>Claude: プロンプト送信
  Claude->>Claude: API 呼び出し
  Claude-->>UI: テキスト応答
  UI->>Store: setPhase*Output
  UI->>User: 対話履歴・プレビュー表示
```

### 資料化フロー

```mermaid
sequenceDiagram
  participant User
  participant VizUI
  participant Gemini
  participant Supabase
  User->>VizUI: プロンプト・スライド選択、生成実行
  VizUI->>Gemini: スライド文章 + デザインプロンプト
  Gemini-->>VizUI: 画像
  VizUI->>Supabase: generated_files メタデータ保存
  VizUI->>User: プレビュー表示
```

### PPTX 変換フロー

```mermaid
sequenceDiagram
  participant User
  participant PPTXUI
  participant PptxService
  User->>PPTXUI: 並び替え・ファイル名・生成
  PPTXUI->>PptxService: 画像一覧・ファイル名
  PptxService->>PptxService: pptxgenjs で .pptx 生成
  PptxService-->>PPTXUI: Blob/URL
  PPTXUI->>User: ダウンロード
```

---

## Components and Interfaces

### Summary

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
|-----------|--------------|--------|---------------|------------------|-----------|
| Home | UI | プロジェクト一覧・新規・複製・開く | 1.1〜1.5 | projectStore (P0) | State |
| MainWork | UI | ヘッダー・サイドバー・メイン領域、保存 | 1.6, 1.7, 2.x | projectStore (P0), routing (P0) | State |
| Phase1〜4 | UI | 各フェーズのフォーム・対話履歴・プレビュー・API 呼び出し | 2.1〜2.11 | projectStore (P0), ClaudeService (P0) | Service, State |
| DesignPrompt Management | UI + Data | プロンプト登録・一覧・選択・編集・削除 | 3.1〜3.5 | supabase service (P0) | Service, State |
| Visualization | UI | プロンプト選択・対象選択・生成実行・プレビュー | 4.1〜4.6 | projectStore (P0), GeminiService (P0), supabase (P0) | Service, State |
| PPTX Export | UI | 一覧・並び替え・ファイル名・生成・DL | 5.1〜5.6 | projectStore / visualization state (P0), PptxService (P0) | Service, State |
| projectStore | State | プロジェクト一覧・current・phase1〜4 の永続化 | 1.x, 2.x, 6.1, 6.4 | Zustand persist (P0) | State |
| claude service | Service | Claude API 呼び出し・エラー返却 | 2.2, 2.4, 2.6, 2.8, 2.11 | Claude API (P0) | Service |
| gemini service | Service | Gemini API による画像生成 | 4.2, 4.5 | Gemini API (P0) | Service |
| supabase service | Service | projects / phase*_data / design_prompts / generated_files の CRUD | 6.2, 6.3, 3.4, 4.3 | Supabase (P0) | Service |
| pptx service | Service | 画像一覧から .pptx 生成・Blob 返却 | 5.4, 5.5 | pptxgenjs (P0) | Service |

### UI Layer

#### Home

| Field | Detail |
|-------|--------|
| Intent | プロジェクト一覧の表示、新規作成・複製・開くのトリガー |
| Requirements | 1.1, 1.2, 1.3, 1.4 |

**Responsibilities**: projectStore.projects の一覧表示。新規作成時は createProject 後にメイン作業へ遷移。開く時は loadProject 後にメイン作業へ遷移。複製時は新規 ID で projects に追加し current に設定。

**Dependencies**: Inbound — projectStore (P0). Outbound — routing (P0).

**Contracts**: State のみ。projectStore のインターフェースに依存。

**Implementation Notes**: 既存 structure.md のホーム仕様に合わせる。保存はメイン作業側で実行。

#### MainWork (Header, Sidebar, Main)

| Field | Detail |
|-------|--------|
| Intent | プロジェクト名・保存・履歴・設定へのアクセス、フェーズ1〜4・資料化・PPTX へのナビゲーション、現在フェーズのメイン領域 |
| Requirements | 1.5, 1.6, 1.7 |

**Responsibilities**: ヘッダーにプロジェクト名表示と保存ボタン（saveProject）。サイドバーでフェーズ1〜4・資料化・PPTX のルート/パネル切替。メイン領域はルートに応じて Phase1〜4 / Visualization / PPTX のいずれかを表示。

**Dependencies**: Inbound — projectStore (P0)。Outbound — 各子画面コンポーネント (P0)。

**Contracts**: State。ルーティングまたはタブ/パネル状態で子を切り替え。

**Implementation Notes**: 既存 structure.md のメイン作業画面構成に準拠。

#### Phase1〜4（各フェーズ UI）

| Field | Detail |
|-------|--------|
| Intent | 当該フェーズの入力フォーム・対話履歴・プレビュー表示、AI レビュー/生成のトリガー、ローディング・エラー表示 |
| Requirements | 2.1〜2.11 のうち当該フェーズ分 |

**Responsibilities**: projectStore.currentProject.phaseN の読み書き。Claude 呼び出し時は claude service を利用し、成功時は setPhase*Output、失敗時はエラー表示。処理中はローディング表示。

**Dependencies**: Inbound — projectStore (P0), ClaudeService (P0)。Outbound — なし（API はサービス経由）。

**Contracts**: Service（ClaudeService）、State（Project.phase1〜4）。

##### ClaudeService Interface（契約）

- `callClaudeAPI(prompt: string, systemPrompt?: string): Promise<string>`
- Preconditions: 有効な API キーが設定されている。
- Postconditions: 成功時は応答テキスト、失敗時は例外（メッセージで利用者に通知可能）。
- 既存 `frontend/src/services/claude.ts` のシグネチャに準拠。フェーズ別のプロンプト組み立ては UI または専用ヘルパーで実施。

**Implementation Notes**: プロンプトテンプレート（docs/PROMPTS.md）の変数置換は呼び出し側で実施。エラーは 2.11 に従い利用者に通知。

#### DesignPrompt Management

| Field | Detail |
|-------|--------|
| Intent | デザインプロンプトの登録・一覧・選択・編集・削除、design_prompts との同期 |
| Requirements | 3.1〜3.5 |

**Responsibilities**: 一覧表示・フォーム（カテゴリ・色・レイアウト・自由記述等）。登録/更新/削除は supabase service 経由。資料化画面での「選択」は、選択された DesignPrompt を Visualization に渡す状態またはコンテキストで保持。

**Dependencies**: Inbound — supabase service (P0)。Outbound — 選択結果を Visualization が参照 (P1)。

**Contracts**: Service（supabase の design_prompts CRUD）、State（DesignPrompt 型、一覧・選択中 ID）。

**Implementation Notes**: DesignPrompt 型は `frontend/src/types/index.ts` に準拠。Supabase 連携時は design_prompts テーブルと同期。

#### Visualization（資料化画面）

| Field | Detail |
|-------|--------|
| Intent | デザインプロンプト選択・対象スライド選択・出力形式・生成実行・プレビュー・generated_files 保存 |
| Requirements | 4.1〜4.6 |

**Responsibilities**: phase4 のスライド文章と選択された DesignPrompt を Gemini に送信。生成画像をプレビュー表示し、メタデータを supabase service 経由で generated_files に保存。処理中はローディング、エラー時は通知。

**Dependencies**: Inbound — projectStore (P0), GeminiService (P0), supabase service (P0)。Outbound — なし。

**Contracts**: Service（GeminiService, supabase generated_files）、State（Project.phase4, Project.visualization / GeneratedFile[]）。

##### GeminiService Interface（契約）

- スライド文章とデザインプロンプトを受け取り、画像生成結果（URL または Blob）を返すインターフェースを定義する。
- エラー時は例外をスローし、呼び出し側で 4.5 に従い利用者に通知。

**Implementation Notes**: 生成画像の永続化（ストレージ URL または Base64 等）と generated_files メタデータの対応は実装で定義。PPTX 変換で参照可能にすること（4.6）を満たす。

#### PPTX Export

| Field | Detail |
|-------|--------|
| Intent | 変換対象画像一覧の表示・並び替え・ファイル名指定・pptx 生成・ダウンロード、0件時の案内 |
| Requirements | 5.1〜5.6 |

**Responsibilities**: 生成済み画像（currentProject.visualization.files 等）の一覧表示。並び替え状態を保持。ファイル名入力。PptxService に画像一覧とファイル名を渡し .pptx を取得しダウンロード。0件時は実行不可とし案内表示。

**Dependencies**: Inbound — projectStore / visualization (P0), PptxService (P0)。Outbound — なし。

**Contracts**: Service（PptxService）、State（GeneratedFile[] の並び順・ファイル名）。

##### PptxService Interface（契約）

- 入力: 画像一覧（URL または Blob のリスト、スライド順）、出力ファイル名。
- 出力: .pptx の Blob またはダウンロード用 URL。
- 既存または新規 `pptx service` で pptxgenjs をラップする。

**Implementation Notes**: 5.6 の「対象を追加するよう案内」は資料化画面へのナビゲーションまたはメッセージで対応。

### State Layer

#### projectStore

| Field | Detail |
|-------|--------|
| Intent | プロジェクト一覧・現在プロジェクト・phase1〜4 の保持と永続化（Zustand persist）、Supabase 連携時の同期 |
| Requirements | 1.x, 2.9, 6.1, 6.4 |

**State model**: currentProject: Project | null、projects: Project[]。persist でローカルストレージに保存。

**Implementation Notes**: Where Supabase が利用可能である場合、saveProject または専用 sync で projects / phase*_data を Supabase に反映。loadProject 時は永続化データから復元（6.4）。

### Data Models

#### Domain Model

- **Project**: 集約ルート。id, name, createdAt, updatedAt、および phase1〜phase4, visualization（GeneratedFile[]）を持つ。フェーズ間の参照は Project 内の phase* で完結。
- **DesignPrompt**: 集約。id, name, category, design, customPrompt 等。design_prompts テーブルと 1:1。
- **GeneratedFile**: エンティティ。id, projectId, designPromptId, fileType, filePath, slideNumber。generated_files テーブルと対応。
- **Invariants**: フェーズ N の output はフェーズ N+1 の input の前提となる。visualization.files は phase4 のスライド順と対応可能であること。

#### Logical Data Model

- **projects**: id (PK), name, created_at, updated_at。必要に応じて phase1_data〜phase4_data を別カラムまたは JSONB で保持。
- **design_prompts**: id (PK), name, category, design (JSONB), custom_prompt, その他メタデータ。
- **generated_files**: id (PK), project_id (FK), design_prompt_id (FK), file_type, file_path, slide_number。
- **Consistency**: プロジェクト削除時は generated_files の削除方針を定義（カスケードまたは論理削除）。トランザクション境界は「プロジェクト保存」「デザインプロンプト保存」「生成ファイルメタデータ保存」単位。

#### Data Contracts & Integration

- **Supabase**: projects / phase*_data の読み書きは Project 型と相互変換。design_prompts は DesignPrompt 型と相互変換。generated_files は GeneratedFile 型と相互変換。API ペイロードは JSON。
- **Claude / Gemini**: リクエストはプロンプト文字列および必要に応じて画像。レスポンスはテキストまたは画像 URL/Blob。本設計では API スキーマの詳細は research.md または既存実装に委ね、設計書では入出力の責務のみ記載。

---

## Error Handling

### Error Strategy

- **User errors**: 入力不備はフィールド検証でメッセージ表示。保存失敗時は「保存に失敗しました」等のメッセージと再試行案内。
- **Claude API エラー** (2.11): ステータス・メッセージを利用者に表示し、再試行可能とする。
- **Gemini API エラー** (4.5): 同様にエラー内容を表示し、再試行可能とする。
- **Supabase エラー**: ネットワーク/権限エラー時は「同期に失敗しました」等とし、オフライン時はローカル persist のみ継続（Graceful Degradation）。

### Monitoring

- フロント: 重大な API エラーは console または将来のログ送信先に記録。ユーザーにはアクション可能なメッセージを表示。

---

## Testing Strategy

- **Unit**: projectStore の createProject / loadProject / saveProject / setPhase* の状態遷移。Claude/Gemini/Pptx のサービス層のモックを用いた成功・失敗分岐。
- **Integration**: プロジェクト作成→フェーズ1 入力→Claude モックで output 設定→保存→再読み込みで phase1 が復元されること。デザインプロンプト登録→一覧取得。資料化モックで generated_files にメタデータが保存されること。
- **E2E/UI**: ホームで新規作成→メイン作業でフェーズ1 でレビュー要求→履歴に結果が追加される。資料化でプロンプト選択→生成→プレビュー表示。PPTX で一覧→並び替え→ファイル名入力→生成→ダウンロードが開始される。
- **Performance**: 大量プロジェクト一覧表示、phase4 のスライド数が多い場合のプレビュー・PPTX 生成時間は必要に応じて計測。現フェーズでは目標値は非必須とする。

---

## Optional Sections

### Security Considerations

- 個人利用を想定し、認証は未使用可。API キー（Claude, Gemini）はクライアントの VITE_* で参照するため、本番では環境に応じたキー管理（バンドルに含めない等）を推奨。詳細は steering または組織方針に従う。

### Performance & Scalability

- プロジェクト数・フェーズデータサイズが増えた場合の persist 復元時間、Supabase の読み書き量に留意。必要に応じて遅延読み込みやページングを検討。現スコープでは明確な目標値は設けない。
