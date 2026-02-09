export interface DemoPaper {
    id: string;
    title: string;
    authors: string[];
    year: number;
    studyType: 'RCT' | 'cohort' | 'case-control' | 'review' | 'meta-analysis';
    sampleSize: number;
    population: string;
    keyFindings: Array<{
        claim: string;
        outcome: string;
        effectSize: string;
        pValue: string;
        confidence: number;
    }>;
    methodology: string;
    limitations: string[];
    fullText: string; // Pre-loaded, cleaned text
}

export interface DemoSynthesis {
    id: string;
    topic: string;
    papers: DemoPaper[];
    contradictions: Array<{
        id: string;
        outcome: string;
        paperA: { id: string; claim: string; evidence: string };
        paperB: { id: string; claim: string; evidence: string };
        rootCause: string;
        resolution: string;
        confidenceInResolution: number;
    }>;
    agreedFindings: Array<{
        claim: string;
        supportingPapers: string[];
        confidence: number;
    }>;
    evidenceGaps: string[];
    methodologyComparison: {
        studyTypes: Array<{ type: string; count: number; avgQuality: number }>;
        riskOfBias: string[];
    };
    synthesisConfidence: number;
    keyRecommendation: string;
    uncertaintyFlags: string[];
}
