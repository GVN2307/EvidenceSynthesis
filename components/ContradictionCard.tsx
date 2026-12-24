"use client";

import { useState } from "react";
import { DemoSynthesis } from "@/types/demo";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

interface ContradictionCardProps {
    contradiction: DemoSynthesis["contradictions"][0];
}

export function ContradictionCard({ contradiction }: ContradictionCardProps) {
    const [expanded, setExpanded] = useState(false);
    const confidencePercent = Math.round(contradiction.confidenceInResolution * 100);

    const hasLongQuote =
        contradiction.paperA.evidence.length > 100 ||
        contradiction.paperB.evidence.length > 100;

    return (
        <article className="chronis-metal rounded-[24px] flex flex-col h-full overflow-hidden transition-transform duration-300 hover:-translate-y-1">
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-line/35 flex justify-between items-start gap-4">
                <div className="space-y-1">
                    <p className="text-[12px] font-medium text-contradiction">
                        Disputed outcome
                    </p>
                    <h4 className="font-display text-[20px] font-medium tracking-[-0.025em] leading-[1.2] text-ink">
                        {contradiction.outcome}
                    </h4>
                </div>
                <span className="font-mono-tabular text-[11px] px-2.5 py-1 rounded-full chronis-recess text-ink-3 shrink-0">
                    {contradiction.id}
                </span>
            </div>

            {/* Paper A vs Paper B */}
            <div className="p-6 flex-grow space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="chronis-recess rounded-[16px] p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-mono-tabular text-ink-3">
                            <span className="text-violet-3">Study A</span>
                            <span>{contradiction.paperA.id}</span>
                        </div>
                        <p className="text-[13.5px] leading-[1.5] text-ink">
                            &ldquo;{contradiction.paperA.claim}&rdquo;
                        </p>
                        <p className="text-[12px] leading-[1.5] text-ink-3 border-l-2 border-violet-2/40 pl-2.5">
                            {expanded
                                ? contradiction.paperA.evidence
                                : contradiction.paperA.evidence.slice(0, 100) +
                                  (contradiction.paperA.evidence.length > 100 ? "…" : "")}
                        </p>
                    </div>

                    <div className="chronis-recess rounded-[16px] p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-mono-tabular text-ink-3">
                            <span className="text-contradiction">Study B</span>
                            <span>{contradiction.paperB.id}</span>
                        </div>
                        <p className="text-[13.5px] leading-[1.5] text-ink">
                            &ldquo;{contradiction.paperB.claim}&rdquo;
                        </p>
                        <p className="text-[12px] leading-[1.5] text-ink-3 border-l-2 border-contradiction/40 pl-2.5">
                            {expanded
                                ? contradiction.paperB.evidence
                                : contradiction.paperB.evidence.slice(0, 100) +
                                  (contradiction.paperB.evidence.length > 100 ? "…" : "")}
                        </p>
                    </div>
                </div>

                {hasLongQuote && (
                    <button
                        type="button"
                        onClick={() => setExpanded((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-violet-3 hover:text-ink transition-colors"
                    >
                        {expanded ? (
                            <>
                                Show less <ChevronUp className="w-3.5 h-3.5" />
                            </>
                        ) : (
                            <>
                                Show full quotes <ChevronDown className="w-3.5 h-3.5" />
                            </>
                        )}
                    </button>
                )}

                {/* Root Cause */}
                <div className="flex items-center gap-2 text-[12.5px] text-uncertainty bg-uncertainty/10 border border-uncertainty/20 rounded-[12px] px-3.5 py-2.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span className="leading-snug">{contradiction.rootCause}</span>
                </div>

                {/* Resolution */}
                <div className="space-y-1.5">
                    <p className="text-[12px] font-medium text-agreement">Resolution</p>
                    <p className="text-[13.5px] leading-[1.58] text-ink-2 border-l-2 border-agreement/60 pl-3">
                        {contradiction.resolution}
                    </p>
                </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-black/25 border-t border-line/35 space-y-2">
                <div className="flex justify-between items-center text-[12px]">
                    <span className="text-ink-3">Resolution confidence</span>
                    <span className="font-mono-tabular text-ink">{confidencePercent}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slab-3 overflow-hidden">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-2 to-agreement transition-all duration-500"
                        style={{ width: `${confidencePercent}%` }}
                    />
                </div>
            </div>
        </article>
    );
}
