import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, FiveWInput, Phase1Output, FiveWImproved, Phase3Output, SlideContent, PhaseMessage } from '../types';

interface ProjectStore {
  currentProject: Project | null;
  projects: Project[];

  createProject: (name: string) => void;
  loadProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  renameProject: (projectId: string, name: string) => void;
  deleteProject: (projectId: string) => void;
  saveProject: () => void;

  setPhase1Input: (input: FiveWInput) => void;
  setPhase1Output: (output: Phase1Output) => void;
  setPhase2Input: (additionalInfo: string) => void;
  setPhase2Output: (output: FiveWImproved) => void;
  setPhase3Input: (messages: string[], preferredStructure?: string) => void;
  setPhase3Output: (output: Phase3Output) => void;
  setPhase4Input: (factSheet: string, mode: 'normal' | 'verbose') => void;
  setPhase4Output: (output: SlideContent[]) => void;
  appendPhaseMessages: (phase: 1 | 2 | 3 | 4, messages: PhaseMessage[]) => void;
  setVisualization: (designPromptId: string, files: import('../types').GeneratedFile[]) => void;
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      currentProject: null,
      projects: [],

      createProject: (name) => {
        const newProject: Project = {
          id: crypto.randomUUID(),
          name,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          projects: [...state.projects, newProject],
          currentProject: newProject,
        }));
      },

      loadProject: (id) => {
        const project = get().projects.find((p) => p.id === id);
        if (project) {
          set({ currentProject: project });
        }
      },

      duplicateProject: (id) => {
        const project = get().projects.find((p) => p.id === id);
        if (!project) return;
        const clone: Project = {
          ...JSON.parse(JSON.stringify(project)),
          id: crypto.randomUUID(),
          name: `${project.name} (コピー)`,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          projects: [...state.projects, clone],
          currentProject: clone,
        }));
      },

      renameProject: (projectId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => {
          const nextProjects = state.projects.map((p) =>
            p.id === projectId ? { ...p, name: trimmed, updatedAt: new Date() } : p
          );
          const nextCurrent =
            state.currentProject?.id === projectId
              ? { ...state.currentProject, name: trimmed, updatedAt: new Date() }
              : state.currentProject;
          return { projects: nextProjects, currentProject: nextCurrent };
        });
      },

      deleteProject: (projectId) => {
        set((state) => {
          const nextProjects = state.projects.filter((p) => p.id !== projectId);
          const nextCurrent =
            state.currentProject?.id === projectId ? null : state.currentProject;
          return { projects: nextProjects, currentProject: nextCurrent };
        });
      },

      saveProject: () => {
        const current = get().currentProject;
        if (!current) return;

        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === current.id ? { ...current, updatedAt: new Date() } : p
          ),
        }));
      },

      setPhase1Input: (input) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase1: { ...state.currentProject.phase1, input } as Project['phase1'] }
            : null,
        }));
      },

      setPhase1Output: (output) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase1: { ...state.currentProject.phase1, output } as Project['phase1'] }
            : null,
        }));
      },

      setPhase2Input: (additionalInfo) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase2: { ...state.currentProject.phase2, input: additionalInfo } as Project['phase2'] }
            : null,
        }));
      },

      setPhase2Output: (output) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase2: { ...state.currentProject.phase2, output } as Project['phase2'] }
            : null,
        }));
      },

      setPhase3Input: (messages, preferredStructure) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase3: { ...state.currentProject.phase3, input: { messages, preferredStructure } } as Project['phase3'] }
            : null,
        }));
      },

      setPhase3Output: (output) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase3: { ...state.currentProject.phase3, output } as Project['phase3'] }
            : null,
        }));
      },

      setPhase4Input: (factSheet, mode) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase4: { ...state.currentProject.phase4, input: factSheet, mode } as Project['phase4'] }
            : null,
        }));
      },

      setPhase4Output: (output) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, phase4: { ...state.currentProject.phase4, output } as Project['phase4'] }
            : null,
        }));
      },

      appendPhaseMessages: (phase, messages) => {
        set((state) => {
          if (!state.currentProject) return state;
          const prev =
            phase === 1 ? state.currentProject.phase1?.messages ?? []
            : phase === 2 ? state.currentProject.phase2?.messages ?? []
            : phase === 3 ? state.currentProject.phase3?.messages ?? []
            : state.currentProject.phase4?.messages ?? [];
          const next = [...prev, ...messages];
          const cur = state.currentProject;
          const updated: Project = {
            ...cur,
            phase1: phase === 1 ? { ...cur.phase1, messages: next } as Project['phase1'] : cur.phase1,
            phase2: phase === 2 ? { ...cur.phase2, messages: next } as Project['phase2'] : cur.phase2,
            phase3: phase === 3 ? { ...cur.phase3, messages: next } as Project['phase3'] : cur.phase3,
            phase4: phase === 4 ? { ...cur.phase4, messages: next } as Project['phase4'] : cur.phase4,
          };
          return { currentProject: updated };
        });
      },

      setVisualization: (designPromptId, files) => {
        set((state) => ({
          currentProject: state.currentProject
            ? { ...state.currentProject, visualization: { designPromptId, files } }
            : null,
        }));
      },
    }),
    {
      name: 'presentation-builder-storage',
    }
  )
);
