import { describe, it, expect, beforeEach } from "vitest";
import {
    sanitizeJsonResponse,
    parseAndValidateSynthesis,
    filterSynthesisByExcludedPapers,
    buildMarkdownReport,
    buildCsvExport,
    DemoSynthesisSchema,
} from "@/lib/synthesis-utils";
import { useDemoStore } from "@/lib/store";
import { DemoPaper, DemoSynthesis } from "@/types/demo";
import { CAFFEINE_PAPERS, DEMO_SYNTHESIS } from "@/lib/demo-data";

function generateLargePapers(count: number, findingsPerPaper: number, textSizeBytes = 2048): DemoPaper[] {
    const filler = "Empirical clinical cohort observation with measured cognitive variance. ".repeat(
        Math.ceil(textSizeBytes / 70)
    );
    const studyTypes: DemoPaper["studyType"][] = [
        "RCT",
        "cohort",
        "case-control",
        "review",
        "meta-analysis",
    ];
    return Array.from({ length: count }, (_, i) => ({
        id: `p${i + 1}`,
        title: `Study ${i + 1}: Effect of Intervention, "Alpha" on Metric #${i + 1}`,
        authors: [`Author ${i + 1}A`, `Author ${i + 1}B`],
        year: 2010 + (i % 17),
        studyType: studyTypes[i % studyTypes.length],
        sampleSize: 50 + i * 15,
        population: `Adult cohort ${i + 1} (18-65 yrs)`,
        keyFindings: Array.from({ length: findingsPerPaper }, (_, j) => ({
            claim: `Outcome ${j + 1} shifted by ${(i + j) % 25}% in group ${i + 1}, with "notes"`,
            outcome: `Metric_${j + 1}`,
            effectSize: j % 3 === 0 ? "large" : j % 3 === 1 ? "medium" : "small",
            pValue: j % 4 === 0 ? "p<0.001" : "p<0.05",
            confidence: Number((0.5 + ((i + j) % 50) / 100).toFixed(2)),
        })),
        methodology: "Randomized double-blind protocol",
        limitations: [`Limitation ${i + 1}`],
        fullText: filler.slice(0, textSizeBytes),
    }));
}

function generateLargeSynthesis(paperCount: number, findingsPerPaper: number, contradictionsCount: number): DemoSynthesis {
    const papers = generateLargePapers(paperCount, findingsPerPaper, 512);
    return {
        id: `stress-syn-${paperCount}`,
        topic: `High-Volume Stress Synthesis (${paperCount} papers)`,
        papers,
        contradictions: Array.from({ length: contradictionsCount }, (_, i) => {
            const aIdx = i % paperCount;
            const bIdx = (i + 1) % paperCount;
            return {
                id: `c${i + 1}`,
                outcome: `Disputed_Metric_${i + 1}`,
                paperA: { id: papers[aIdx].id, claim: `Positive effect ${i}`, evidence: `Quote A ${i}` },
                paperB: { id: papers[bIdx].id, claim: `Null effect ${i}`, evidence: `Quote B ${i}` },
                rootCause: "Study Design & Population Mismatch",
                resolution: `Reconciled variance across cohorts ${aIdx + 1} and ${bIdx + 1}`,
                confidenceInResolution: 0.78,
            };
        }),
        agreedFindings: Array.from({ length: Math.max(10, Math.floor(paperCount / 2)) }, (_, i) => ({
            claim: `Shared finding ${i + 1}`,
            supportingPapers: [papers[i % paperCount].id, papers[(i + 1) % paperCount].id],
            confidence: 0.85,
        })),
        evidenceGaps: Array.from({ length: 15 }, (_, i) => `Gap ${i + 1}: Long-term longitudinal data`),
        methodologyComparison: {
            studyTypes: [
                { type: "RCT", count: Math.ceil(paperCount / 5), avgQuality: 0.91 },
                { type: "cohort", count: Math.floor(paperCount / 5), avgQuality: 0.76 },
            ],
            riskOfBias: ["Self-reporting bias", "Publication bias", "Small subgroup power"],
        },
        synthesisConfidence: 0.82,
        keyRecommendation: "Interpret acute gains separately from chronic outcomes.",
        uncertaintyFlags: ["Dose heterogeneity", "Short follow-up intervals"],
    };
}

describe("AIRA Stress Suite — High-Volume Synthesis Parsing", () => {
    it("TC-STR-001: parses and validates 100 papers (500 findings, 50 contradictions) under 500ms", () => {
        const syn = generateLargeSynthesis(100, 5, 50);
        const origPapers = syn.papers;
        const strippedPayload = {
            ...syn,
            papers: syn.papers.map((p) => ({ ...p, fullText: "" })),
        };
        const raw = "```json\n" + JSON.stringify(strippedPayload) + "\n```";

        const start = performance.now();
        const result = parseAndValidateSynthesis(raw, origPapers);
        const elapsedMs = performance.now() - start;

        expect(result.papers).toHaveLength(100);
        expect(result.contradictions).toHaveLength(50);
        expect(result.papers[99].fullText).toBe(origPapers[99].fullText);
        expect(elapsedMs).toBeLessThan(500);
    });

    it("TC-STR-002: re-hydrates 100 papers each with 50KB fullText (~5MB total) cleanly", () => {
        const origPapers = generateLargePapers(100, 1, 50 * 1024);
        const syn: DemoSynthesis = {
            ...DEMO_SYNTHESIS,
            papers: origPapers.map((p) => ({ ...p, fullText: "" })),
        };
        const raw = JSON.stringify(syn);

        const result = parseAndValidateSynthesis(raw, origPapers);
        const totalChars = result.papers.reduce((sum, p) => sum + p.fullText.length, 0);

        expect(result.papers).toHaveLength(100);
        expect(totalChars).toBeGreaterThanOrEqual(100 * 50 * 1024);
    });

    it("TC-STR-003: sanitizes 1,000 trailing commas inside fenced JSON output", () => {
        const items = Array.from({ length: 1000 }, (_, i) => `{"id":"p${i}",}`).join(",");
        const raw = "```JSON\n[" + items + ",]\n```";
        const cleaned = sanitizeJsonResponse(raw);
        const parsed = JSON.parse(cleaned) as Array<{ id: string }>;

        expect(parsed).toHaveLength(1000);
        expect(parsed[0].id).toBe("p0");
        expect(parsed[999].id).toBe("p999");
    });

    it("TC-STR-004: runs 250 repeated DemoSynthesisSchema validations under 1000ms", () => {
        const start = performance.now();
        for (let i = 0; i < 250; i++) {
            const parsed = DemoSynthesisSchema.safeParse(DEMO_SYNTHESIS);
            expect(parsed.success).toBe(true);
        }
        const elapsedMs = performance.now() - start;
        expect(elapsedMs).toBeLessThan(1000);
    });
});

describe("AIRA Stress Suite — Adversarial & Edge-Case Inputs", () => {
    it("TC-STR-005: preserves SQL-injection-like and XSS-like strings safely as inert data", () => {
        const hostile = {
            ...DEMO_SYNTHESIS,
            topic: `<script>alert("xss")</script> ' OR 1=1; --`,
            keyRecommendation: `DROP TABLE papers; <img src=x onerror=alert(1)>`,
        };
        const result = parseAndValidateSynthesis(JSON.stringify(hostile), CAFFEINE_PAPERS);
        expect(result.topic).toContain("<script>");
        expect(result.keyRecommendation).toContain("DROP TABLE papers;");
    });

    it("TC-STR-006: handles Unicode, RTL scripts, emoji, and escaped newlines across parsing & CSV", () => {
        const intl = {
            ...DEMO_SYNTHESIS,
            topic: "تحليل الأدلة العلمية — 证据综合 🧪\nLine 2",
            papers: [
                {
                    ...CAFFEINE_PAPERS[0],
                    title: 'Etude "Café" — خط الأساس 🔬',
                    keyFindings: [
                        {
                            claim: "Line 1\nLine 2, \"quoted\"",
                            outcome: "المذاكرة",
                            effectSize: "medium",
                            pValue: "p<0.05",
                            confidence: 0.88,
                        },
                    ],
                },
            ],
        };
        const result = parseAndValidateSynthesis(JSON.stringify(intl), CAFFEINE_PAPERS);
        const csv = buildCsvExport(result);
        expect(result.topic).toContain("证据综合");
        expect(csv).toContain('"Etude ""Café"" — خط الأساس 🔬"');
        expect(csv).toContain('"Line 1\nLine 2, ""quoted"""');
    });

    it("TC-STR-007: rejects invalid nested LLM outputs (negative sampleSize, empty ID, >1 confidence)", () => {
        const badSample = {
            ...DEMO_SYNTHESIS,
            papers: [{ ...CAFFEINE_PAPERS[0], sampleSize: -10 }],
        };
        const badId = {
            ...DEMO_SYNTHESIS,
            id: "",
        };
        const badFindingConf = {
            ...DEMO_SYNTHESIS,
            papers: [
                {
                    ...CAFFEINE_PAPERS[0],
                    keyFindings: [{ ...CAFFEINE_PAPERS[0].keyFindings[0], confidence: 1.01 }],
                },
            ],
        };

        expect(() => parseAndValidateSynthesis(JSON.stringify(badSample), CAFFEINE_PAPERS)).toThrow();
        expect(() => parseAndValidateSynthesis(JSON.stringify(badId), CAFFEINE_PAPERS)).toThrow();
        expect(() => parseAndValidateSynthesis(JSON.stringify(badFindingConf), CAFFEINE_PAPERS)).toThrow();
    });

    it("TC-STR-008: handles empty string, whitespace-only, and truncated JSON safely", () => {
        expect(() => parseAndValidateSynthesis("", CAFFEINE_PAPERS)).toThrow();
        expect(() => parseAndValidateSynthesis("   \n\t  ", CAFFEINE_PAPERS)).toThrow();
        expect(() => parseAndValidateSynthesis('{"id":"x","topic":"cut off', CAFFEINE_PAPERS)).toThrow();
    });
});

describe("AIRA Stress Suite — What-If Sensitivity Boundaries", () => {
    it("TC-STR-009: filters 500 papers & 250 contradictions across 50 rapid exclusion steps under 250ms", () => {
        const syn = generateLargeSynthesis(500, 2, 250);
        const start = performance.now();

        for (let step = 0; step < 50; step++) {
            const excluded = syn.papers.slice(0, step * 10).map((p) => p.id);
            const filtered = filterSynthesisByExcludedPapers(syn, syn.papers, excluded);
            expect(filtered.papers.length).toBe(500 - step * 10);
            expect(filtered.synthesisConfidence).toBeGreaterThanOrEqual(0.1);
            expect(filtered.synthesisConfidence).toBeLessThanOrEqual(1);
        }

        const elapsedMs = performance.now() - start;
        expect(elapsedMs).toBeLessThan(250);
    });

    it("TC-STR-010: handles duplicate and non-existent excluded paper IDs gracefully", () => {
        const result = filterSynthesisByExcludedPapers(DEMO_SYNTHESIS, CAFFEINE_PAPERS, [
            "p1",
            "p1",
            "non-existent-999",
            "",
        ]);
        expect(result.papers.map((p) => p.id)).not.toContain("p1");
        expect(result.papers.length).toBe(CAFFEINE_PAPERS.length - 1);
    });

    it("TC-STR-011: preserves confidence >= 0.1 even when 100% of papers are excluded", () => {
        const syn = generateLargeSynthesis(50, 2, 20);
        const allIds = syn.papers.map((p) => p.id);
        const filtered = filterSynthesisByExcludedPapers(syn, syn.papers, allIds);
        expect(filtered.papers).toHaveLength(0);
        expect(filtered.contradictions).toHaveLength(0);
        expect(filtered.agreedFindings).toHaveLength(0);
        expect(filtered.synthesisConfidence).toBe(0.1);
    });
});

describe("AIRA Stress Suite — Export & Store Throughput", () => {
    beforeEach(() => {
        useDemoStore.getState().reset();
    });

    it("TC-STR-012: exports 1,000 findings to RFC-4180 CSV and Markdown under 250ms", () => {
        const syn = generateLargeSynthesis(200, 5, 100);

        const start = performance.now();
        const csv = buildCsvExport(syn);
        const md = buildMarkdownReport(syn);
        const elapsedMs = performance.now() - start;

        const csvRows = csv.split("\n");
        expect(csvRows.length).toBe(1001);
        expect(md).toContain(`# Evidence Synthesis Report: ${syn.topic}`);
        expect(md).toContain("## Evidence Gaps");
        expect(md).toContain("## Uncertainty Flags");
        expect(elapsedMs).toBeLessThan(250);
    });

    it("TC-STR-013: handles 1,000 rapid Zustand store mutations without state corruption", () => {
        const store = useDemoStore.getState();
        const samplePapers = generateLargePapers(1000, 1, 128);

        const start = performance.now();
        for (let i = 0; i < 1000; i++) {
            store.setIsAnalyzing(i % 2 === 0);
            store.addPaper(samplePapers[i]);
        }
        const elapsedMs = performance.now() - start;

        expect(useDemoStore.getState().papers).toHaveLength(1000);
        expect(useDemoStore.getState().isAnalyzing).toBe(false);
        expect(elapsedMs).toBeLessThan(500);

        useDemoStore.getState().reset();
        expect(useDemoStore.getState().papers).toHaveLength(0);
    });
});
