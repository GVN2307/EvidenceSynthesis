import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DemoPaper, DemoSynthesis } from '@/types/demo';
import { CAFFEINE_PAPERS, DEMO_SYNTHESIS } from './demo-data';

interface DemoStore {
    papers: DemoPaper[];
    synthesis: DemoSynthesis | null;
    isAnalyzing: boolean;

    // Actions
    loadDemoData: () => void;
    addPaper: (paper: DemoPaper) => void;
    setSynthesis: (result: DemoSynthesis) => void;
    setIsAnalyzing: (isAnalyzing: boolean) => void;
    reset: () => void;
}

export const useDemoStore = create<DemoStore>()(
    persist(
        (set) => ({
            papers: [],
            synthesis: null,
            isAnalyzing: false,

            loadDemoData: () => {
                set({ papers: CAFFEINE_PAPERS, synthesis: DEMO_SYNTHESIS });
            },

            addPaper: (paper) => set((state) => ({ papers: [...state.papers, paper] })),

            setSynthesis: (result) => set({ synthesis: result }),

            setIsAnalyzing: (status) => set({ isAnalyzing: status }),

            reset: () => set({ papers: [], synthesis: null, isAnalyzing: false }),
        }),
        {
            name: 'evidence-synthesis-demo-storage',
        }
    )
);
