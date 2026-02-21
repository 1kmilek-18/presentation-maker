-- プロジェクトテーブル
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- フェーズ1データ
CREATE TABLE phase1_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  input_why TEXT,
  input_who TEXT,
  input_what TEXT,
  input_when TEXT,
  input_where TEXT,
  input_document_type TEXT,
  input_use_case TEXT,
  output_problems JSONB,
  output_questions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- フェーズ2データ
CREATE TABLE phase2_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  input_additional_info TEXT,
  output_improved_5w JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- フェーズ3データ
CREATE TABLE phase3_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  input_messages JSONB,
  input_preferred_structure TEXT,
  output_slide_structure JSONB,
  output_research_list JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- フェーズ4データ
CREATE TABLE phase4_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  input_fact_sheet TEXT,
  input_mode TEXT DEFAULT 'normal',
  output_slide_contents JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- デザインプロンプト
CREATE TABLE design_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  prompt TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 生成ファイル
CREATE TABLE generated_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  design_prompt_id UUID REFERENCES design_prompts(id),
  file_type TEXT NOT NULL,
  file_path TEXT NOT NULL,
  slide_number INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_phase1_project ON phase1_data(project_id);
CREATE INDEX idx_phase2_project ON phase2_data(project_id);
CREATE INDEX idx_phase3_project ON phase3_data(project_id);
CREATE INDEX idx_phase4_project ON phase4_data(project_id);
CREATE INDEX idx_generated_files_project ON generated_files(project_id);
