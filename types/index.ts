import { SynthesisResult } from "./synthesis";

export * from "./synthesis";

/** Structural timestamp compatible with Firestore Timestamp, Date, or ISO string. */
export type TimestampLike = Date | string | number | { seconds: number; nanoseconds: number };

export type EvidenceStrength = "strong" | "moderate" | "weak";
export type AnalysisStatus = "idle" | "uploading" | "extracting" | "ready" | "processing" | "complete" | "error";
export type ExtractionStatus = "idle" | "loading" | "success" | "error";

export type ExtractionErrorCode =
    | "NOT_PDF"
    | "SCANNED_IMAGE"
    | "PASSWORD_PROTECTED"
    | "FILE_TOO_LARGE"
    | "EXTRACTION_TIMEOUT"
    | "CORRUPTED"
    | "UNKNOWN_ERROR";

export interface PaperMetadata {
    paper_id: string;
    title: string;
    authors: string[];
    year: number | null;
    doi?: string;
    text_length: number;
    keywords?: string[];
}

export interface Paper {
    id?: string; // Firestore document ID
    analysisId: string;
    extractedText: string;
    metadata: PaperMetadata;
    tables?: { caption: string; content: string }[];
    figures?: { caption: string; description: string }[];
    key_findings?: string[];
    upload_timestamp?: TimestampLike;
}

export interface Analysis {
    id?: string; // Firestore document ID
    createdAt: TimestampLike;
    status: AnalysisStatus;
    papers: PaperMetadata[];
    synthesisResult: SynthesisResult | null;
    errorMessage: string | null;
    userId: string;
    lastAttemptAt?: TimestampLike;
}

// UI specific types
export interface UIState {
    activeTab: 'agreement' | 'contradictions' | 'quality' | 'raw';
    selectedContradictionId: string | null;
    isAnalyzing: boolean;
    error: string | null;
}
