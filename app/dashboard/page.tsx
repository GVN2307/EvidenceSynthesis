"use client";

import { useDemoStore } from "@/lib/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgreementGraph } from "@/components/AgreementGraph";
import { ContradictionCard } from "@/components/ContradictionCard";
import { EvidenceQuality } from "@/components/EvidenceQuality";
import { RawSynthesis } from "@/components/RawSynthesis";
import { WhatIfAnalysis } from "@/components/WhatIfAnalysis";
import { TourMode } from "@/components/TourMode";
import {
    FileText,
    Share2,
    Download,
    Zap,
    Check,
    ArrowLeft,
    AlertCircle,
    Compass,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AnalysisDashboard() {
    const synthesis = useDemoStore((state) => state.synthesis);
    const papers = useDemoStore((state) => state.papers);
    const [activeTab, setActiveTab] = useState("agreement");
    const [isCopied, setIsCopied] = useState(false);
    const [excludedPaperIds, setExcludedPaperIds] = useState<string[]>([]);
    const router = useRouter();

    useEffect(() => {
        const timer = setTimeout(() => {
            if (!synthesis && papers.length === 0) {
                // Keep empty state visible
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [synthesis, papers, router]);

    if (!synthesis) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-7 px-6 max-w-md mx-auto text-center">
                <div className="w-16 h-16 rounded-[20px] chronis-metal flex items-center justify-center text-violet-3">
                    <Zap className="w-7 h-7" />
                </div>
                <div className="space-y-2.5">
                    <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink">
                        No synthesis loaded
                    </h2>
                    <p className="text-[15px] leading-[1.55] text-ink-2">
                        Start the instant demo or paste your own papers to build an agreement map.
                    </p>
                </div>
                <button
                    onClick={() => router.push("/")}
                    className="chronis-btn h-12 px-6 text-[15px]"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Return home
                </button>
            </div>
        );
    }

    const filteredPapers = papers.filter((p) => !excludedPaperIds.includes(p.id));

    const filteredSynthesis = {
        ...synthesis,
        papers: filteredPapers,
        agreedFindings: synthesis.agreedFindings.filter((finding) =>
            finding.supportingPapers.some((pid) => !excludedPaperIds.includes(pid))
        ),
        contradictions: synthesis.contradictions.filter(
            (c) =>
                !excludedPaperIds.includes(c.paperA.id) &&
                !excludedPaperIds.includes(c.paperB.id)
        ),
        synthesisConfidence:
            papers.length > 0
                ? Math.max(0.1, synthesis.synthesisConfidence * (filteredPapers.length / papers.length))
                : synthesis.synthesisConfidence,
    };

    const confidencePercentage = Math.round(filteredSynthesis.synthesisConfidence * 100);
    const ringCircumference = 2 * Math.PI * 26;
    const ringOffset = ringCircumference - (ringCircumference * confidencePercentage) / 100;

    const handleExport = () => {
        window.print();
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-transparent text-ink relative">
            <TourMode />

            {/* Sticky Top Veil Bar */}
            <header className="sticky top-0 z-40 chronis-veil">
                <div className="max-w-[1680px] mx-auto px-[var(--edge)] h-[74px] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-5 min-w-0">
                        <button
                            onClick={() => router.push("/")}
                            className="inline-flex items-center gap-2 text-[14px] font-medium text-ink-2 hover:text-ink transition-colors shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">Home</span>
                        </button>
                        <span className="h-4 w-px bg-line/60 hidden sm:block" />
                        <span className="font-display text-[17px] font-semibold tracking-[-0.03em] text-ink truncate">
                            Evidence<span className="text-violet-2">.</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <div id="what-if-mode">
                            <WhatIfAnalysis
                                papers={papers}
                                excludedIds={excludedPaperIds}
                                onTogglePaper={(id) => {
                                    setExcludedPaperIds((prev) =>
                                        prev.includes(id)
                                            ? prev.filter((pid) => pid !== id)
                                            : [...prev, id]
                                    );
                                }}
                            />
                        </div>
                        <button
                            onClick={handleExport}
                            className="chronis-btn-dark h-10 px-4 text-[13px] hidden sm:inline-flex"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Export
                        </button>
                        <button
                            onClick={handleShare}
                            aria-label="Copy link"
                            className="chronis-btn-dark h-10 w-10"
                        >
                            {isCopied ? (
                                <Check className="w-4 h-4 text-agreement" />
                            ) : (
                                <Share2 className="w-3.5 h-3.5" />
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-[1680px] mx-auto px-[var(--edge)] pt-8 pb-20 space-y-10">
                {/* Summary Header */}
                <section className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
                    <div className="space-y-3 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-3">
                            <span className="inline-flex items-center gap-2 font-mono-tabular text-violet-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-2" />
                                {filteredPapers.length} / {papers.length} active papers
                            </span>
                            <span>·</span>
                            <span className="font-mono-tabular text-agreement">
                                {filteredSynthesis.agreedFindings.length} agreed
                            </span>
                            <span>·</span>
                            <span className="font-mono-tabular text-contradiction">
                                {filteredSynthesis.contradictions.length} contradictions
                            </span>
                        </div>
                        <h1 className="font-display font-medium text-[clamp(32px,4.2vw,58px)] leading-[1.03] tracking-[-0.04em] text-ink">
                            {filteredSynthesis.topic || "Evidence Synthesis"}
                        </h1>
                    </div>

                    {/* Global Confidence Instrument */}
                    <div className="chronis-metal rounded-[24px] px-6 py-4 flex items-center gap-5 shrink-0">
                        <div className="text-right space-y-0.5">
                            <p className="text-[12px] text-ink-3">Global confidence</p>
                            <p className="font-mono-tabular text-3xl font-semibold text-ink tracking-[-0.03em]">
                                {confidencePercentage}%
                            </p>
                        </div>
                        <div className="relative w-16 h-16">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                                <circle
                                    cx="32"
                                    cy="32"
                                    r="26"
                                    fill="none"
                                    stroke="oklch(0.30 0.03 293 / 0.55)"
                                    strokeWidth="4.5"
                                />
                                <circle
                                    cx="32"
                                    cy="32"
                                    r="26"
                                    fill="none"
                                    stroke="url(#chronisConfGrad)"
                                    strokeWidth="4.5"
                                    strokeDasharray={ringCircumference}
                                    strokeDashoffset={ringOffset}
                                    strokeLinecap="round"
                                    className="transition-all duration-500 ease-out"
                                />
                                <defs>
                                    <linearGradient id="chronisConfGrad" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="oklch(0.702 0.165 293)" />
                                        <stop offset="100%" stopColor="#10b981" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                    </div>
                </section>

                {/* Main Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
                    <div className="overflow-x-auto pb-1">
                        <TabsList className="chronis-recess h-auto p-1.5 rounded-[16px] inline-flex gap-1">
                            <TabsTrigger
                                value="agreement"
                                id="agreement-tab"
                                className="rounded-[12px] px-5 py-2.5 text-[14px] font-medium text-ink-3 data-[state=active]:bg-slab-3 data-[state=active]:text-ink data-[state=active]:shadow-[inset_0_1px_0_oklch(1_0_0/0.12)] transition-all"
                            >
                                Agreement Map
                            </TabsTrigger>
                            <TabsTrigger
                                value="contradictions"
                                id="contradiction-tab"
                                className="rounded-[12px] px-5 py-2.5 text-[14px] font-medium text-ink-3 data-[state=active]:bg-slab-3 data-[state=active]:text-ink data-[state=active]:shadow-[inset_0_1px_0_oklch(1_0_0/0.12)] transition-all"
                            >
                                Contradictions
                                <span className="ml-2 font-mono-tabular text-[12px] text-contradiction">
                                    {filteredSynthesis.contradictions.length}
                                </span>
                            </TabsTrigger>
                            <TabsTrigger
                                value="quality"
                                className="rounded-[12px] px-5 py-2.5 text-[14px] font-medium text-ink-3 data-[state=active]:bg-slab-3 data-[state=active]:text-ink data-[state=active]:shadow-[inset_0_1px_0_oklch(1_0_0/0.12)] transition-all"
                            >
                                Evidence Quality
                            </TabsTrigger>
                            <TabsTrigger
                                value="raw"
                                className="rounded-[12px] px-5 py-2.5 text-[14px] font-medium text-ink-3 data-[state=active]:bg-slab-3 data-[state=active]:text-ink data-[state=active]:shadow-[inset_0_1px_0_oklch(1_0_0/0.12)] transition-all"
                            >
                                Raw Data
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="agreement" className="mt-0">
                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                            <div className="xl:col-span-8 chronis-panel rounded-[28px] overflow-hidden relative min-h-[560px]">
                                <AgreementGraph
                                    synthesisResult={filteredSynthesis}
                                    papers={filteredPapers}
                                />
                            </div>

                            <aside className="xl:col-span-4 space-y-5">
                                {/* Key Verdict */}
                                <div className="chronis-metal rounded-[24px] p-6 space-y-3">
                                    <div className="flex items-center gap-2 text-[13px] font-medium text-violet-3">
                                        <Zap className="w-4 h-4" />
                                        Key verdict
                                    </div>
                                    <p className="text-[15px] leading-[1.6] text-ink">
                                        {filteredSynthesis.keyRecommendation}
                                    </p>
                                </div>

                                {/* Agreed Findings */}
                                <div className="chronis-panel rounded-[24px] p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-[14px] font-medium text-ink-2">
                                            Agreed findings
                                        </h3>
                                        <span className="font-mono-tabular text-[12px] text-agreement">
                                            {filteredSynthesis.agreedFindings.length} total
                                        </span>
                                    </div>

                                    {filteredSynthesis.agreedFindings.length > 0 ? (
                                        <div className="space-y-4">
                                            {filteredSynthesis.agreedFindings.map((f, i) => (
                                                <div
                                                    key={i}
                                                    className="pb-4 border-b border-line/35 last:border-b-0 last:pb-0 space-y-2.5"
                                                >
                                                    <p className="text-[14px] leading-[1.52] text-ink">
                                                        {f.claim}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {f.supportingPapers.map((pid, j) => (
                                                            <span
                                                                key={j}
                                                                className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-full chronis-recess text-ink-2"
                                                            >
                                                                {pid}
                                                            </span>
                                                        ))}
                                                        <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-full bg-agreement/15 text-agreement">
                                                            {Math.round(f.confidence * 100)}%
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-[13px] text-ink-3">
                                            No consensus claims among the active papers.
                                        </p>
                                    )}
                                </div>

                                {/* Evidence Gaps & Uncertainty Flags (previously hidden) */}
                                {(filteredSynthesis.evidenceGaps?.length > 0 ||
                                    filteredSynthesis.uncertaintyFlags?.length > 0) && (
                                    <div className="chronis-panel rounded-[24px] p-6 space-y-5">
                                        {filteredSynthesis.evidenceGaps?.length > 0 && (
                                            <div className="space-y-2.5">
                                                <h3 className="text-[13px] font-medium text-ink-2 flex items-center gap-2">
                                                    <Compass className="w-4 h-4 text-violet-3" />
                                                    Evidence gaps
                                                </h3>
                                                <ul className="space-y-2">
                                                    {filteredSynthesis.evidenceGaps.map((gap, i) => (
                                                        <li
                                                            key={i}
                                                            className="text-[13px] leading-[1.5] text-ink-2 pl-3 border-l border-violet-2/40"
                                                        >
                                                            {gap}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {filteredSynthesis.uncertaintyFlags?.length > 0 && (
                                            <div className="space-y-2.5 pt-4 border-t border-line/35">
                                                <h3 className="text-[13px] font-medium text-uncertainty flex items-center gap-2">
                                                    <AlertCircle className="w-4 h-4" />
                                                    Uncertainty flags
                                                </h3>
                                                <ul className="space-y-2">
                                                    {filteredSynthesis.uncertaintyFlags.map((flag, i) => (
                                                        <li
                                                            key={i}
                                                            className="text-[13px] leading-[1.5] text-ink-2 pl-3 border-l border-uncertainty/40"
                                                        >
                                                            {flag}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </aside>
                        </div>
                    </TabsContent>

                    <TabsContent value="contradictions" className="mt-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredSynthesis.contradictions.length > 0 ? (
                                filteredSynthesis.contradictions.map((c) => (
                                    <ContradictionCard key={c.id} contradiction={c} />
                                ))
                            ) : (
                                <div className="col-span-full chronis-panel rounded-[28px] py-20 px-6 text-center space-y-4">
                                    <div className="w-14 h-14 rounded-[18px] bg-agreement/15 text-agreement mx-auto flex items-center justify-center">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-ink">
                                        No active contradictions
                                    </h3>
                                    <p className="text-[15px] text-ink-2">
                                        All active papers align on the extracted core metrics.
                                    </p>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="quality" className="mt-0">
                        <EvidenceQuality
                            synthesisResult={filteredSynthesis}
                            papers={filteredPapers}
                        />
                    </TabsContent>

                    <TabsContent value="raw" className="mt-0">
                        <RawSynthesis result={filteredSynthesis} />
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
}
