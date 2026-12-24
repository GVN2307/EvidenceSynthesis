import { describe, it, expect } from "vitest";
import {
    sanitizeJsonResponse,
    parseAndValidateSynthesis,
    filterSynthesisByExcludedPapers,
    buildMarkdownReport,
    buildCsvExport,
} from "@/lib/synthesis-utils";
import { CAFFEINE_PAPERS, DEMO_SYNTHESIS } from "@/lib/demo-data";

describe("sanitizeJsonResponse", () => {
    it("strips markdown json code fences", () => {
        const raw = "```json\n{\"ok\": true}\n```";
        expect(sanitizeJsonResponse(raw)).toBe('{"ok": true}');
    });

    it("strips plain code fences without language tag", () => {
        const raw = "```\n{\"ok\": true}\n```";
        expect(sanitizeJsonResponse(raw)).toBe('{"ok": true}');
    });

    it("removes trailing commas before closing braces and brackets", () => {
        const raw = '{"a": [1, 2,], "b": {"c": 3,},}';
        expect(sanitizeJsonResponse(raw)).toBe('{"a": [1, 2], "b": {"c": 3}}');
    });

    it("returns trimmed valid JSON unchanged", () => {
        const raw = '  {"key": "value"}  ';
        expect(sanitizeJsonResponse(raw)).toBe('{"key": "value"}');
    });
});

describe("parseAndValidateSynthesis", () => {
    it("parses valid fenced JSON, restores fullText, and normalizes averageQuality", () => {
        const payload = {
            ...DEMO_SYNTHESIS,
            papers: DEMO_SYNTHESIS.papers.map((p) => ({ ...p, fullText: "" })),
            methodologyComparison: {
                studyTypes: [{ type: "RCT", count: 1, averageQuality: 0.92 }],
                riskOfBias: ["Self-report"],
            },
        };
        const raw = "```json\n" + JSON.stringify(payload) + "\n```";
        const result = parseAndValidateSynthesis(raw, CAFFEINE_PAPERS);

        expect(result.id).toBe(DEMO_SYNTHESIS.id);
        expect(result.papers[0].fullText).toBe(CAFFEINE_PAPERS[0].fullText);
        expect(result.methodologyComparison.studyTypes[0].avgQuality).toBe(0.92);
    });

    it("falls back to original papers when model returns empty papers array", () => {
        const payload = { ...DEMO_SYNTHESIS, papers: [] };
        const result = parseAndValidateSynthesis(JSON.stringify(payload), CAFFEINE_PAPERS);
        expect(result.papers).toEqual(CAFFEINE_PAPERS);
    });

    it("converts nullable year to 0", () => {
        const payload = {
            ...DEMO_SYNTHESIS,
            papers: [{ ...DEMO_SYNTHESIS.papers[0], year: null }],
        };
        const result = parseAndValidateSynthesis(JSON.stringify(payload), CAFFEINE_PAPERS);
        expect(result.papers[0].year).toBe(0);
    });

    it("throws on malformed JSON", () => {
        expect(() => parseAndValidateSynthesis("{not valid json", CAFFEINE_PAPERS)).toThrow();
    });

    it("throws when synthesisConfidence is out of [0, 1] range", () => {
        const payload = { ...DEMO_SYNTHESIS, synthesisConfidence: 1.5 };
        expect(() =>
            parseAndValidateSynthesis(JSON.stringify(payload), CAFFEINE_PAPERS)
        ).toThrow();
    });

    it("throws on invalid studyType enum", () => {
        const payload = {
            ...DEMO_SYNTHESIS,
            papers: [{ ...DEMO_SYNTHESIS.papers[0], studyType: "anecdote" }],
        };
        expect(() =>
            parseAndValidateSynthesis(JSON.stringify(payload), CAFFEINE_PAPERS)
        ).toThrow();
    });
});

describe("filterSynthesisByExcludedPapers", () => {
    it("returns full synthesis when no papers are excluded", () => {
        const result = filterSynthesisByExcludedPapers(DEMO_SYNTHESIS, CAFFEINE_PAPERS, []);
        expect(result.papers.length).toBe(CAFFEINE_PAPERS.length);
        expect(result.contradictions.length).toBe(DEMO_SYNTHESIS.contradictions.length);
        expect(result.synthesisConfidence).toBeCloseTo(DEMO_SYNTHESIS.synthesisConfidence, 5);
    });

    it("excludes contradictions involving an excluded paper", () => {
        const result = filterSynthesisByExcludedPapers(DEMO_SYNTHESIS, CAFFEINE_PAPERS, ["p1"]);
        expect(result.papers.map((p) => p.id)).not.toContain("p1");
        expect(result.contradictions.some((c) => c.paperA.id === "p1" || c.paperB.id === "p1")).toBe(
            false
        );
    });

    it("scales confidence proportionally and clamps to minimum 0.1", () => {
        const allIds = CAFFEINE_PAPERS.map((p) => p.id);
        const result = filterSynthesisByExcludedPapers(DEMO_SYNTHESIS, CAFFEINE_PAPERS, allIds);
        expect(result.papers.length).toBe(0);
        expect(result.synthesisConfidence).toBe(0.1);
    });

    it("handles empty papers array safely without division by zero", () => {
        const result = filterSynthesisByExcludedPapers(DEMO_SYNTHESIS, [], []);
        expect(result.synthesisConfidence).toBe(DEMO_SYNTHESIS.synthesisConfidence);
    });
});

describe("buildMarkdownReport", () => {
    it("includes topic, recommendation, confidence, findings, contradictions, gaps, and flags", () => {
        const md = buildMarkdownReport(DEMO_SYNTHESIS);
        expect(md).toContain(`# Evidence Synthesis Report: ${DEMO_SYNTHESIS.topic}`);
        expect(md).toContain("## Key Recommendation");
        expect(md).toContain(DEMO_SYNTHESIS.keyRecommendation);
        expect(md).toContain(`Global Confidence: ${Math.round(DEMO_SYNTHESIS.synthesisConfidence * 100)}%`);
        expect(md).toContain("## Agreed Findings");
        expect(md).toContain("## Contradictions");
        if (DEMO_SYNTHESIS.evidenceGaps.length > 0) {
            expect(md).toContain("## Evidence Gaps");
        }
        if (DEMO_SYNTHESIS.uncertaintyFlags.length > 0) {
            expect(md).toContain("## Uncertainty Flags");
        }
    });
});

describe("buildCsvExport", () => {
    it("exports header and one row per finding", () => {
        const csv = buildCsvExport(DEMO_SYNTHESIS);
        const lines = csv.split("\n");
        const totalFindings = DEMO_SYNTHESIS.papers.reduce(
            (sum, p) => sum + Math.max(1, p.keyFindings.length),
            0
        );
        expect(lines[0]).toContain("Paper ID,Title,Year,Study Type,Sample Size");
        expect(lines.length).toBe(totalFindings + 1);
    });

    it("escapes commas and double quotes according to RFC 4180", () => {
        const synthesis = {
            ...DEMO_SYNTHESIS,
            papers: [
                {
                    ...DEMO_SYNTHESIS.papers[0],
                    title: 'Study, "Quoted" Title',
                    keyFindings: [
                        {
                            claim: "Effect improved, significantly",
                            outcome: "Memory",
                            effectSize: "medium",
                            pValue: "p<0.05",
                            confidence: 0.9,
                        },
                    ],
                },
            ],
        };
        const csv = buildCsvExport(synthesis);
        expect(csv).toContain('"Study, ""Quoted"" Title"');
        expect(csv).toContain('"Effect improved, significantly"');
    });

    it("still emits a row for papers with zero key findings", () => {
        const synthesis = {
            ...DEMO_SYNTHESIS,
            papers: [{ ...DEMO_SYNTHESIS.papers[0], keyFindings: [] }],
        };
        const csv = buildCsvExport(synthesis);
        const lines = csv.split("\n");
        expect(lines.length).toBe(2);
        expect(lines[1]).toContain(DEMO_SYNTHESIS.papers[0].id);
    });
});
