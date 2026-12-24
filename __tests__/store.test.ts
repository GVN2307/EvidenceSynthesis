import { describe, it, expect, beforeEach } from "vitest";
import { useDemoStore } from "@/lib/store";
import { CAFFEINE_PAPERS, DEMO_SYNTHESIS } from "@/lib/demo-data";

describe("useDemoStore", () => {
    beforeEach(() => {
        useDemoStore.getState().reset();
    });

    it("starts empty after reset", () => {
        const state = useDemoStore.getState();
        expect(state.papers).toEqual([]);
        expect(state.synthesis).toBeNull();
        expect(state.isAnalyzing).toBe(false);
    });

    it("loads CAFFEINE_PAPERS and DEMO_SYNTHESIS via loadDemoData", () => {
        useDemoStore.getState().loadDemoData();
        const state = useDemoStore.getState();
        expect(state.papers).toEqual(CAFFEINE_PAPERS);
        expect(state.synthesis).toEqual(DEMO_SYNTHESIS);
    });

    it("appends a paper with addPaper", () => {
        const paper = CAFFEINE_PAPERS[0];
        useDemoStore.getState().addPaper(paper);
        expect(useDemoStore.getState().papers).toHaveLength(1);
        expect(useDemoStore.getState().papers[0].id).toBe(paper.id);
    });

    it("toggles isAnalyzing state", () => {
        useDemoStore.getState().setIsAnalyzing(true);
        expect(useDemoStore.getState().isAnalyzing).toBe(true);
        useDemoStore.getState().setIsAnalyzing(false);
        expect(useDemoStore.getState().isAnalyzing).toBe(false);
    });
});
