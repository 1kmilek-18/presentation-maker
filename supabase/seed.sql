-- ============================================================
-- Presentation Builder - シードデータ
-- 実行: supabase db reset でマイグレーション後に自動実行
-- ============================================================

-- 固定UUID（参照の一貫性のため）
-- プロジェクト1: サンプル（フェーズ1〜4まで完了した例）
-- プロジェクト2: 最小サンプル（フェーズ1のみ）
-- デザインプロンプト3件

-- ------------------------------------------------------------
-- 1. デザインプロンプト（資料化時のビジュアル生成用）
-- ------------------------------------------------------------
INSERT INTO design_prompts (id, name, prompt, thumbnail_url) VALUES
  (
    'd1000001-9c0b-4ef8-bb6d-6bb9bd380a11',
    'ミニマル',
    'シンプルで余白を活かしたデザイン。フォントはゴシック体、色は黒・グレー・アクセント1色。図は少なめに要点のみ。',
    NULL
  ),
  (
    'd1000002-9c0b-4ef8-bb6d-6bb9bd380a11',
    'ビジネス',
    'Corporate style: clear headings, bullet points, blue/gray color scheme, professional icons, one key message per slide.',
    NULL
  ),
  (
    'd1000003-9c0b-4ef8-bb6d-6bb9bd380a11',
    'カジュアル',
    '親しみやすいイラスト風、柔らかい色使い、角丸のパネル。堅くならない程度に要点を整理。',
    NULL
  );

-- ------------------------------------------------------------
-- 2. プロジェクト
-- ------------------------------------------------------------
INSERT INTO projects (id, name) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'サンプル：新規事業説明会'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'デモ：フェーズ1のみ');

-- ------------------------------------------------------------
-- 3. フェーズ1データ（5Wレビュー）- サンプルプロジェクト
-- ------------------------------------------------------------
INSERT INTO phase1_data (
  project_id,
  input_why, input_who, input_what, input_when, input_where,
  input_document_type, input_use_case,
  output_problems, output_questions
) VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  '新規事業の予算と体制の理解を得るため',
  '経営会議のメンバー（経営層・各部門長）',
  '新規事業の概要・市場・収支計画・必要なリソース',
  '2025年4月 経営会議',
  '本社会議室（対面）',
  '説明資料',
  '意思決定のための説明会',
  '[
    {"w": "Who", "problem": "聴衆の事前知識レベルが記載されていない"},
    {"w": "What", "problem": "競合比較が含まれていない"}
  ]'::jsonb,
  '[
    {"w": "Why", "question": "承認されない場合の代替案はあるか"},
    {"w": "When", "question": "議論時間は何分を想定しているか"}
  ]'::jsonb
);

-- デモ用：フェーズ1のみのプロジェクト
INSERT INTO phase1_data (
  project_id,
  input_why, input_who, input_what, input_when, input_where,
  input_document_type, input_use_case,
  output_problems, output_questions
) VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
  '製品の価値を伝えるため',
  '見込み顧客',
  '製品紹介・導入事例',
  '未定',
  'オンライン',
  '提案資料',
  '商談のアポ取得',
  '[]'::jsonb,
  '[]'::jsonb
);

-- ------------------------------------------------------------
-- 4. フェーズ2データ（5W改善）- サンプルプロジェクトのみ
-- ------------------------------------------------------------
INSERT INTO phase2_data (
  project_id,
  input_additional_info,
  output_improved_5w
) VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  '競合3社との比較表を追加したい。議論は30分想定。',
  '{
    "why": "新規事業の予算・体制の承認を得るため",
    "who": "経営会議メンバー（経営層・各部門長）。事前に1ページ概要を共有済み。",
    "what": "新規事業の概要・市場・競合比較・収支計画・必要リソース",
    "when": "2025年4月 経営会議（説明15分・議論30分）",
    "where": "本社会議室（対面）"
  }'::jsonb
);

-- ------------------------------------------------------------
-- 5. フェーズ3データ（構成案）- サンプルプロジェクトのみ
-- ------------------------------------------------------------
INSERT INTO phase3_data (
  project_id,
  input_messages,
  input_preferred_structure,
  output_slide_structure,
  output_research_list
) VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  '["経営会議向けに15分で説明したい", "競合比較を入れてほしい"]'::jsonb,
  '表紙 → 背景 → 提案 → 根拠 → まとめ',
  '[
    {"no": 1, "title": "表紙", "message": "新規事業説明", "requiredInfo": "タイトル・日付", "purpose": "タイトル・日付"},
    {"no": 2, "title": "背景と課題", "message": "市場機会と現状の課題", "requiredInfo": "市場データ", "purpose": "背景共有"},
    {"no": 3, "title": "提案概要", "message": "新規事業の概要", "requiredInfo": "事業概要", "purpose": "提案の全体像"},
    {"no": 4, "title": "競合比較", "message": "他社との差別化", "requiredInfo": "競合3社", "purpose": "根拠"},
    {"no": 5, "title": "収支計画", "message": "投資とリターン", "requiredInfo": "数値", "purpose": "意思決定材料"},
    {"no": 6, "title": "まとめ", "message": "お願い", "requiredInfo": "-", "purpose": "クロージング"}
  ]'::jsonb,
  '{
    "external": [
      {"info": "市場規模", "detail": "TAM/SAM/SOM", "purpose": "背景スライド"},
      {"info": "競合3社の特徴", "detail": "強み・弱み・価格", "purpose": "競合比較スライド"}
    ],
    "internal": [
      {"info": "収支計画の前提", "detail": "売上・コスト・投資額", "purpose": "収支スライド"}
    ]
  }'::jsonb
);

-- ------------------------------------------------------------
-- 6. フェーズ4データ（スライド文章）- サンプルプロジェクトのみ
-- ------------------------------------------------------------
INSERT INTO phase4_data (
  project_id,
  input_fact_sheet,
  input_mode,
  output_slide_contents
) VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  '市場規模は約500億円。競合Aはシェア30%、Bは20%。当社は差別化ポイントXで10%獲得を目指す。初年度投資は5千万円、2年目黒字化見込み。',
  'normal',
  '[
    {"slideNumber": 1, "title": "表紙", "mainTitle": "新規事業説明", "subTitle": "経営会議資料", "date": "2025年4月", "presenter": "事業開発部"},
    {"slideNumber": 2, "title": "背景と課題", "message": "市場機会と現状の課題", "mainContent": "市場規模は約500億円で成長中。一方で当社は該当領域に未参入であり、早急な方針決定が必要です。"},
    {"slideNumber": 3, "title": "提案概要", "message": "新規事業の概要", "mainContent": "本新規事業では差別化ポイントXを活かし、2年目黒字化を目指します。初年度投資は5千万円を想定しています。"},
    {"slideNumber": 4, "title": "競合比較", "message": "他社との差別化", "mainContent": "競合Aはシェア30%、Bは20%。当社はXにより顧客ニーズに応えるポジションを狙います。"},
    {"slideNumber": 5, "title": "収支計画", "message": "投資とリターン", "mainContent": "初年度5千万円の投資で、2年目黒字化を見込みます。詳細は別紙の収支計画をご参照ください。"},
    {"slideNumber": 6, "title": "まとめ", "message": "お願い", "mainContent": "ご検討のほど、よろしくお願いいたします。"}
  ]'::jsonb
);

-- ------------------------------------------------------------
-- 7. 生成ファイル（サンプルプロジェクト・デザインプロンプト参照例）
-- ------------------------------------------------------------
INSERT INTO generated_files (
  project_id,
  design_prompt_id,
  file_type,
  file_path,
  slide_number
) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd1000001-9c0b-4ef8-bb6d-6bb9bd380a11', 'image', 'generated/sample-project/slide-1.png', 1),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd1000001-9c0b-4ef8-bb6d-6bb9bd380a11', 'image', 'generated/sample-project/slide-2.png', 2);
