"use client";

import { useState } from "react";
import { DemoPaper } from "@/types/demo";
import { Switch } from "@/components/ui/switch";
import { SlidersHorizontal, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface WhatIfAnalysisProps {
    papers: DemoPaper[];
    excludedIds: string[];
    onTogglePaper: (id: string) => void;
}

export function WhatIfAnalysis({ papers, excludedIds, onTogglePaper }: WhatIfAnalysisProps) {
    const [isOpen, setIsOpen] = useState(false);

    const impactScore =
        excludedIds.length > 0 && papers.length > 0
            ? (excludedIds.length / papers.length) * 100
            : 0;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "inline-flex items-center gap-2 h-10 px-4 rounded-[14px] text-[13px] font-medium transition-all",
                    excludedIds.length > 0
                        ? "bg-uncertainty/15 border border-uncertainty/45 text-uncertainty"
                        : "chronis-btn-dark"
                )}
            >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {excludedIds.length > 0
                    ? `What-If (−${excludedIds.length})`
                    : "What-If"}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/65"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="chronis-panel rounded-[24px] absolute top-full mt-3 right-0 w-[360px] max-w-[90vw] z-50 overflow-hidden">
                        <div className="px-5 py-4 border-b border-line/40 flex justify-between items-center">
                            <h3 className="font-display text-[16px] font-medium text-ink">
                                Sensitivity analysis
                            </h3>
                            <span className="font-mono-tabular text-[11px] px-2.5 py-0.5 rounded-full bg-violet/20 text-violet-3">
                                Live
                            </span>
                        </div>

                        <div className="p-5 space-y-5">
                            <div className="space-y-2.5">
                                <p className="text-[12px] text-ink-3">
                                    Toggle studies to recalculate graph &amp; confidence
                                </p>
                                <div className="space-y-2 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
                                    {papers.map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex items-center justify-between gap-3 p-3 rounded-[14px] chronis-recess"
                                        >
                                            <div className="flex flex-col overflow-hidden">
                                                <span className="font-mono-tabular text-[11px] text-ink-3">
                                                    {p.id} · {p.studyType?.toUpperCase()}
                                                </span>
                                                <span className="text-[13px] font-medium truncate text-ink">
                                                    {p.title}
                                                </span>
                                            </div>
                                            <Switch
                                                checked={!excludedIds.includes(p.id)}
                                                onCheckedChange={() => onTogglePaper(p.id)}
                                                className="data-[state=checked]:bg-agreement"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {excludedIds.length > 0 && (
                                <div className="flex items-center gap-3 p-3.5 rounded-[14px] bg-contradiction/10 border border-contradiction/20">
                                    <TrendingDown className="w-4 h-4 text-contradiction shrink-0" />
                                    <p className="text-[12.5px] text-ink-2">
                                        Confidence reduced by{" "}
                                        <span className="font-mono-tabular text-contradiction font-medium">
                                            {impactScore.toFixed(0)}%
                                        </span>{" "}
                                        with {excludedIds.length} excluded
                                    </p>
                                </div>
                            )}

                            <button
                                onClick={() => setIsOpen(false)}
                                className="chronis-btn w-full !min-h-[44px] !rounded-[14px] text-[14px]"
                            >
                                Apply view
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
