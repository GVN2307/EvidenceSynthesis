import { describe, it, expect } from "vitest";
import { ContradictionSchema, SynthesisResultSchema } from "@/types/synthesis";
import { DemoSynthesisSchema } from "@/lib/synthesis-utils";
import { DEMO_SYNTHESIS } from "@/lib/demo-data";

describe("ContradictionSchema", () => {
    it("accepts a valid contradiction object", () => {
        const parsed = ContradictionSchema.safeParse({
            id: "c1",
            outcome_measured: "Memory consolidation",
            paper_a_claim: {
                paper_id: "p1",
                finding: "Improves recall",
                effect_size: "medium",
                p_value: "p<0.05",
            },
            paper_b_claim: {
                paper_id: "p2",
                finding: "No long-term effect",
                effect_size: "null",
                p_value: "p=0.42",
            },
            root_cause_analysis: "Short-term vs long-term protocol difference",
            resolution: "Acute benefit does not equal chronic protection",
            confidence_in_resolution: 0.85,
        });
        expect(parsed.success).toBe(true);
    });

    it("rejects confidence_in_resolution outside [0, 1]", () => {
        const parsed = ContradictionSchema.safeParse({
            id: "c1",
            outcome_measured: "Memory",
            paper_a_claim: {
                paper_id: "p1",
                finding: "Yes",
                effect_size: "large",
                p_value: "p<0.01",
            },
            paper_b_claim: {
                paper_id: "p2",
                finding: "No",
                effect_size: "null",
                p_value: "p=0.5",
            },
            root_cause_analysis: "Mismatch",
            resolution: "Unclear",
            confidence_in_resolution: -0.2,
        });
        expect(parsed.success).toBe(false);
    });
});

describe("SynthesisResultSchema", () => {
    it("accepts valid evidence_strength values", () => {
        const parsed = SynthesisResultSchema.safeParse({
            synthesis_id: "syn-1",
            topic: "Caffeine",
            papers_analyzed: 2,
            agreed_findings: [
                {
                    claim: "Acts as stimulant",
                    supporting_papers: ["p1", "p2"],
                    confidence: 0.95,
                    evidence_strength: "strong",
                },
            ],
            contradictions: [],
            methodology_comparison: {
                study_types: [{ type: "RCT", count: 2, avg_quality: 0.9 }],
                risk_of_bias: [],
            },
            evidence_gaps: [],
            synthesis_confidence: 0.9,
            key_recommendation: "Moderate intake",
            uncertainty_flags: [],
        });
        expect(parsed.success).toBe(true);
    });
});

describe("DemoSynthesisSchema", () => {
    it("validates the built-in DEMO_SYNTHESIS fixture without errors", () => {
        const parsed = DemoSynthesisSchema.safeParse(DEMO_SYNTHESIS);
        expect(parsed.success).toBe(true);
    });
});
