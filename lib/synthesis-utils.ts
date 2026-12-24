import { z } from "zod";
import { DemoPaper, DemoSynthesis } from "@/types/demo";

export const DemoPaperFindingSchema = z.object({
    claim: z.string(),
    outcome: z.string(),
    effectSize: z.string(),
    pValue: z.string(),
    confidence: z.number().min(0).max(1),
});

export const DemoPaperSchema = z.object({
    id: z.string().min(1),
    title: z.string(),
    authors: z.array(z.string()),
    year: z.number().nullable().transform((val) => val ?? 0),
    studyType: z.enum(["RCT", "cohort", "case-control", "review", "meta-analysis"]),
    sampleSize: z.number().min(0),
    population: z.string(),
    keyFindings: z.array(DemoPaperFindingSchema),
    methodology: z.string(),
    limitations: z.array(z.string()),
    fullText: z.string().default(""),
});

export const DemoContradictionSchema = z.object({
    id: z.string().min(1),
    outcome: z.string(),
    paperA: z.object({ id: z.string().min(1), claim: z.string(), evidence: z.string() }),
    paperB: z.object({ id: z.string().min(1), claim: z.string(), evidence: z.string() }),
    rootCause: z.string(),
    resolution: z.string(),
    confidenceInResolution: z.number().min(0).max(1),
});

export const DemoAgreedFindingSchema = z.object({
    claim: z.string(),
    supportingPapers: z.array(z.string()),
    confidence: z.number().min(0).max(1),
});

export const DemoSynthesisSchema = z.object({
    id: z.string().min(1),
    topic: z.string(),
    papers: z.array(DemoPaperSchema),
    contradictions: z.array(DemoContradictionSchema),
    agreedFindings: z.array(DemoAgreedFindingSchema),
    evidenceGaps: z.array(z.string()),
    methodologyComparison: z.object({
        studyTypes: z.array(
            z.object({
                type: z.string(),
                count: z.number().min(0),
                avgQuality: z.number().min(0).max(1).optional(),
                averageQuality: z.number().min(0).max(1).optional(),
            })
        ),
        riskOfBias: z.array(z.string()),
    }),
    synthesisConfidence: z.number().min(0).max(1),
    keyRecommendation: z.string(),
    uncertaintyFlags: z.array(z.string()),
});

/**
 * Strips markdown code fences and trailing commas from raw LLM JSON output.
 */
export function sanitizeJsonResponse(raw: string): string {
    let cleanStr = raw.trim();
    if (cleanStr.startsWith("```")) {
        cleanStr = cleanStr.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    }
    cleanStr = cleanStr.replace(/,\s*([\]}])/g, "$1");
    return cleanStr;
}

/**
 * Parses, Zod-validates, and re-hydrates `fullText` onto a raw LLM synthesis payload.
 */
export function parseAndValidateSynthesis(
    raw: string,
    originalPapers: DemoPaper[]
): DemoSynthesis {
    const cleanStr = sanitizeJsonResponse(raw);
    const parsed: unknown = JSON.parse(cleanStr);
    const validated = DemoSynthesisSchema.parse(parsed);

    const hydratedPapers: DemoPaper[] =
        validated.papers.length > 0
            ? validated.papers.map((p) => {
                  const original = originalPapers.find((orig) => orig.id === p.id);
                  return {
                      ...p,
                      fullText: original ? original.fullText : p.fullText,
                  };
              })
            : originalPapers;

    const normalizedStudyTypes = validated.methodologyComparison.studyTypes.map((st) => ({
        type: st.type,
        count: st.count,
        avgQuality: st.avgQuality ?? st.averageQuality ?? 0,
    }));

    return {
        ...validated,
        papers: hydratedPapers,
        methodologyComparison: {
            studyTypes: normalizedStudyTypes,
            riskOfBias: validated.methodologyComparison.riskOfBias,
        },
    };
}

/**
 * Recalculates active papers, agreed findings, contradictions, and global confidence
 * when papers are excluded in What-If sensitivity analysis.
 */
export function filterSynthesisByExcludedPapers(
    synthesis: DemoSynthesis,
    papers: DemoPaper[],
    excludedPaperIds: string[]
): DemoSynthesis {
    const excluded = new Set(excludedPaperIds);
    const filteredPapers = papers.filter((p) => !excluded.has(p.id));

    return {
        ...synthesis,
        papers: filteredPapers,
        agreedFindings: synthesis.agreedFindings.filter((finding) =>
            finding.supportingPapers.some((pid) => !excluded.has(pid))
        ),
        contradictions: synthesis.contradictions.filter(
            (c) => !excluded.has(c.paperA.id) && !excluded.has(c.paperB.id)
        ),
        synthesisConfidence:
            papers.length > 0
                ? Math.max(
                      0.1,
                      synthesis.synthesisConfidence * (filteredPapers.length / papers.length)
                  )
                : synthesis.synthesisConfidence,
    };
}

/**
 * Builds a clean Markdown summary report from a synthesis result.
 */
export function buildMarkdownReport(result: DemoSynthesis): string {
    return [
        `# Evidence Synthesis Report: ${result.topic}`,
        "",
        "## Key Recommendation",
        result.keyRecommendation,
        "",
        "## Confidence",
        `Global Confidence: ${Math.round(result.synthesisConfidence * 100)}%`,
        "",
        "## Agreed Findings",
        ...result.agreedFindings.map(
            (f) => `- ${f.claim} (Confidence: ${Math.round(f.confidence * 100)}%)`
        ),
        "",
        "## Contradictions",
        ...result.contradictions.map((c) => `- **${c.outcome}**: ${c.resolution}`),
        ...(result.evidenceGaps?.length
            ? ["", "## Evidence Gaps", ...result.evidenceGaps.map((g) => `- ${g}`)]
            : []),
        ...(result.uncertaintyFlags?.length
            ? ["", "## Uncertainty Flags", ...result.uncertaintyFlags.map((u) => `- ${u}`)]
            : []),
    ].join("\n");
}

function escapeCsvCell(value: string | number): string {
    const str = String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

/**
 * Exports all extracted paper findings as an RFC-4180 CSV string.
 */
export function buildCsvExport(result: DemoSynthesis): string {
    const headers = [
        "Paper ID",
        "Title",
        "Year",
        "Study Type",
        "Sample Size",
        "Outcome",
        "Claim",
        "Effect Size",
        "p-Value",
        "Finding Confidence",
    ];

    const rows: string[] = [headers.map(escapeCsvCell).join(",")];

    for (const paper of result.papers) {
        if (paper.keyFindings.length === 0) {
            rows.push(
                [
                    paper.id,
                    paper.title,
                    paper.year,
                    paper.studyType,
                    paper.sampleSize,
                    "",
                    "",
                    "",
                    "",
                    "",
                ]
                    .map(escapeCsvCell)
                    .join(",")
            );
            continue;
        }

        for (const finding of paper.keyFindings) {
            rows.push(
                [
                    paper.id,
                    paper.title,
                    paper.year,
                    paper.studyType,
                    paper.sampleSize,
                    finding.outcome,
                    finding.claim,
                    finding.effectSize,
                    finding.pValue,
                    finding.confidence,
                ]
                    .map(escapeCsvCell)
                    .join(",")
            );
        }
    }

    return rows.join("\n");
}
