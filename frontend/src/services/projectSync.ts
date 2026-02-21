import { supabase } from './supabase';
import type { Project } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * 現在のプロジェクトを Supabase に同期する（projects + phase*_data）。
 * 未設定時は何もしない。
 */
export async function syncProjectToSupabase(project: Project): Promise<void> {
  if (!isSupabaseConfigured() || !supabase) return;

  const { error: projectError } = await supabase
    .from('projects')
    .upsert(
      {
        id: project.id,
        name: project.name,
        created_at: new Date(project.createdAt).toISOString(),
        updated_at: new Date(project.updatedAt).toISOString(),
      },
      { onConflict: 'id' }
    );
  if (projectError) throw new Error(projectError.message);

  if (project.phase1) {
    await supabase.from('phase1_data').delete().eq('project_id', project.id);
    await supabase.from('phase1_data').insert({
      project_id: project.id,
      input_why: project.phase1.input.why,
      input_who: project.phase1.input.who,
      input_what: project.phase1.input.what,
      input_when: project.phase1.input.when,
      input_where: project.phase1.input.where,
      input_document_type: project.phase1.input.documentType,
      input_use_case: project.phase1.input.useCase,
      output_problems: project.phase1.output?.problems ?? null,
      output_questions: project.phase1.output?.questions ?? null,
    });
  }

  if (project.phase2) {
    await supabase.from('phase2_data').delete().eq('project_id', project.id);
    await supabase.from('phase2_data').insert({
      project_id: project.id,
      input_additional_info: project.phase2.input,
      output_improved_5w: project.phase2.output ?? null,
    });
  }

  if (project.phase3) {
    await supabase.from('phase3_data').delete().eq('project_id', project.id);
    await supabase.from('phase3_data').insert({
      project_id: project.id,
      input_messages: project.phase3.input.messages,
      input_preferred_structure: project.phase3.input.preferredStructure ?? null,
      output_slide_structure: project.phase3.output ? { slides: project.phase3.output.slides, researchList: project.phase3.output.researchList } : null,
      output_research_list: null,
    });
  }

  if (project.phase4) {
    await supabase.from('phase4_data').delete().eq('project_id', project.id);
    await supabase.from('phase4_data').insert({
      project_id: project.id,
      input_fact_sheet: project.phase4.input,
      input_mode: project.phase4.mode,
      output_slide_contents: project.phase4.output ?? null,
    });
  }

  if (project.visualization?.files?.length) {
    await supabase.from('generated_files').delete().eq('project_id', project.id);
    await supabase.from('generated_files').insert(
      project.visualization.files.map((f) => ({
        id: f.id,
        project_id: f.projectId,
        design_prompt_id: f.designPromptId,
        file_type: f.fileType,
        file_path: f.filePath,
        slide_number: f.slideNumber,
      }))
    );
  }
}

/**
 * Supabase からプロジェクトを取得して Project 型で返す。
 */
export async function loadProjectFromSupabase(id: string): Promise<Project | null> {
  if (!isSupabaseConfigured() || !supabase) return null;

  const { data: proj, error: projErr } = await supabase.from('projects').select('*').eq('id', id).single();
  if (projErr || !proj) return null;

  const [p1, p2, p3, p4, gf] = await Promise.all([
    supabase.from('phase1_data').select('*').eq('project_id', id).limit(1).maybeSingle(),
    supabase.from('phase2_data').select('*').eq('project_id', id).limit(1).maybeSingle(),
    supabase.from('phase3_data').select('*').eq('project_id', id).limit(1).maybeSingle(),
    supabase.from('phase4_data').select('*').eq('project_id', id).limit(1).maybeSingle(),
    supabase.from('generated_files').select('*').eq('project_id', id),
  ]);

  const project: Project = {
    id: proj.id,
    name: proj.name,
    createdAt: new Date(proj.created_at),
    updatedAt: new Date(proj.updated_at),
  };

  if (p1.data?.project_id) {
    project.phase1 = {
      input: {
        why: p1.data.input_why ?? '',
        who: p1.data.input_who ?? '',
        what: p1.data.input_what ?? '',
        when: p1.data.input_when ?? '',
        where: p1.data.input_where ?? '',
        documentType: p1.data.input_document_type ?? '',
        useCase: p1.data.input_use_case ?? '',
      },
      output: p1.data.output_problems ? { problems: p1.data.output_problems, questions: p1.data.output_questions ?? [] } : undefined,
    };
  }

  if (p2.data?.project_id) {
    project.phase2 = {
      input: p2.data.input_additional_info ?? '',
      output: p2.data.output_improved_5w ?? undefined,
    };
  }

  if (p3.data?.project_id) {
    project.phase3 = {
      input: {
        messages: (p3.data.input_messages as string[]) ?? [],
        preferredStructure: p3.data.input_preferred_structure ?? undefined,
      },
      output: p3.data.output_slide_structure as Project['phase3'] extends { output?: infer O } ? O : never,
    };
  }

  if (p4.data?.project_id) {
    project.phase4 = {
      input: p4.data.input_fact_sheet ?? '',
      mode: (p4.data.input_mode as 'normal' | 'verbose') ?? 'normal',
      output: p4.data.output_slide_contents ?? undefined,
    };
  }

  if (gf.data?.length) {
    project.visualization = {
      designPromptId: gf.data[0]?.design_prompt_id ?? '',
      files: gf.data.map((r: { id: string; project_id: string; design_prompt_id: string; file_type: string; file_path: string; slide_number: number }) => ({
        id: r.id,
        projectId: r.project_id,
        designPromptId: r.design_prompt_id,
        fileType: r.file_type as 'image' | 'pdf',
        filePath: r.file_path,
        slideNumber: r.slide_number ?? 0,
      })),
    };
  }

  return project;
}
