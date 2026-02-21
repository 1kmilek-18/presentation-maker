import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DesignPrompt } from '../types';

interface DesignPromptStore {
  prompts: DesignPrompt[];
  addPrompt: (prompt: Omit<DesignPrompt, 'id'>) => void;
  updatePrompt: (id: string, data: Partial<DesignPrompt>) => void;
  deletePrompt: (id: string) => void;
  getById: (id: string) => DesignPrompt | undefined;
}

export const useDesignPromptStore = create<DesignPromptStore>()(
  persist(
    (set, get) => ({
      prompts: [],

      addPrompt: (data) => {
        const prompt: DesignPrompt = {
          ...data,
          id: crypto.randomUUID(),
        };
        set((state) => ({ prompts: [...state.prompts, prompt] }));
      },

      updatePrompt: (id, data) => {
        set((state) => ({
          prompts: state.prompts.map((p) => (p.id === id ? { ...p, ...data } : p)),
        }));
      },

      deletePrompt: (id) => {
        set((state) => ({ prompts: state.prompts.filter((p) => p.id !== id) }));
      },

      getById: (id) => get().prompts.find((p) => p.id === id),
    }),
    { name: 'presentation-builder-design-prompts' }
  )
);
