"use client";

import React, { useMemo, useState } from "react";
import ReactFlow, {
    Background,
    Controls,
    Node,
    Edge,
    MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { DemoSynthesis, DemoPaper } from "@/types/demo";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface AgreementGraphProps {
    synthesisResult: DemoSynthesis;
    papers: DemoPaper[];
}

export function AgreementGraph({ synthesisResult, papers }: AgreementGraphProps) {
    const [selectedPaper, setSelectedPaper] = useState<DemoPaper | null>(null);

    const { nodes, edges } = useMemo(() => {
        const initialNodes: Node[] = papers.map((paper, index) => {
            const angle = (index / Math.max(papers.length, 1)) * 2 * Math.PI - Math.PI / 2;
            const radius = papers.length <= 2 ? 170 : 210;
            return {
                id: paper.id,
                data: {
                    label: (
                        <div className="text-left space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tabular text-[#c4b2f9]">
                                <span>{paper.id}</span>
                                <span>{paper.year}</span>
                            </div>
                            <div className="text-[11px] font-medium leading-[1.3] text-[#f3f0fb]">
                                {paper.title.length > 44
                                    ? paper.title.substring(0, 44) + "…"
                                    : paper.title}
                            </div>
                            <div className="text-[9px] font-mono-tabular text-[#9d92b8]">
                                {paper.studyType?.toUpperCase()}
                                {paper.sampleSize > 0 ? ` · n=${paper.sampleSize}` : ""}
                            </div>
                        </div>
                    ),
                },
                position: {
                    x: 400 + radius * Math.cos(angle),
                    y: 280 + radius * Math.sin(angle),
                },
                style: {
                    background: "linear-gradient(180deg, #1d192b, #15121f)",
                    color: "#f3f0fb",
                    border: "1px solid rgba(157, 124, 244, 0.45)",
                    borderRadius: "18px",
                    padding: "12px 14px",
                    width: 196,
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 18px 36px -18px #000",
                },
            };
        });

        const initialEdges: Edge[] = [];

        synthesisResult.agreedFindings.forEach((finding, fIndex) => {
            const paperIds = finding.supportingPapers.filter((pid) =>
                papers.some((p) => p.id === pid)
            );
            for (let i = 0; i < paperIds.length; i++) {
                for (let j = i + 1; j < paperIds.length; j++) {
                    initialEdges.push({
                        id: `agreement-${fIndex}-${i}-${j}`,
                        source: paperIds[i],
                        target: paperIds[j],
                        label: "Agrees",
                        style: { stroke: "#10b981", strokeWidth: 2 },
                        labelStyle: { fill: "#10b981", fontSize: 10, fontWeight: 500 },
                        labelBgStyle: { fill: "#050505", fillOpacity: 0.85 },
                        labelBgPadding: [6, 3],
                        labelBgBorderRadius: 6,
                        animated: true,
                    });
                }
            }
        });

        synthesisResult.contradictions.forEach((contradiction, cIndex) => {
            if (
                papers.some((p) => p.id === contradiction.paperA.id) &&
                papers.some((p) => p.id === contradiction.paperB.id)
            ) {
                initialEdges.push({
                    id: `contradiction-${cIndex}`,
                    source: contradiction.paperA.id,
                    target: contradiction.paperB.id,
                    label: "Conflict",
                    style: { stroke: "#ec6b7c", strokeWidth: 2, strokeDasharray: "5,5" },
                    labelStyle: { fill: "#ec6b7c", fontSize: 10, fontWeight: 500 },
                    labelBgStyle: { fill: "#050505", fillOpacity: 0.85 },
                    labelBgPadding: [6, 3],
                    labelBgBorderRadius: 6,
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: "#ec6b7c",
                    },
                });
            }
        });

        return { nodes: initialNodes, edges: initialEdges };
    }, [synthesisResult, papers]);

    return (
        <div className="w-full h-full min-h-[560px] relative bg-[#050505]">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                fitView
                fitViewOptions={{ padding: 0.28 }}
                className="bg-[#050505]"
                proOptions={{ hideAttribution: true }}
                onNodeClick={(_, node) => {
                    const paper = papers.find((p) => p.id === node.id);
                    if (paper) setSelectedPaper(paper);
                }}
            >
                <Background color="rgba(157, 124, 244, 0.16)" gap={24} size={1} />
                <Controls />
            </ReactFlow>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex items-center gap-4 bg-[#050505]/90 px-4 py-2.5 rounded-[14px] border border-line/50 z-10 text-[12px] text-ink-2">
                <div className="flex items-center gap-2">
                    <span className="w-4 h-0.5 bg-agreement rounded-full" />
                    <span>Agreement</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-4 h-0 border-t-2 border-dashed border-contradiction" />
                    <span>Contradiction</span>
                </div>
                <span className="text-ink-3 hidden sm:inline">· Click node to inspect</span>
            </div>

            <Dialog
                open={!!selectedPaper}
                onOpenChange={(open) => !open && setSelectedPaper(null)}
            >
                <DialogContent className="chronis-panel border-line/60 text-ink sm:max-w-lg rounded-[24px]">
                    <DialogHeader>
                        <DialogTitle className="font-display leading-snug text-xl font-medium tracking-[-0.025em] text-ink">
                            {selectedPaper?.title}
                        </DialogTitle>
                        <DialogDescription className="text-ink-3 font-mono-tabular text-[12px]">
                            {selectedPaper?.authors.join(", ")} · {selectedPaper?.year} ·{" "}
                            {selectedPaper?.studyType?.toUpperCase()}
                            {selectedPaper?.sampleSize ? ` · n=${selectedPaper.sampleSize}` : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-2">
                        <div className="chronis-recess p-4 rounded-[16px] max-h-[260px] overflow-y-auto custom-scrollbar">
                            <p className="text-[14px] text-ink-2 leading-[1.6] break-words">
                                {selectedPaper?.fullText || "No full text available."}
                            </p>
                        </div>

                        {selectedPaper?.keyFindings && selectedPaper.keyFindings.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="text-[12px] font-medium text-ink-3">
                                    Extracted findings
                                </h4>
                                <div className="space-y-2">
                                    {selectedPaper.keyFindings.map((kf, idx) => (
                                        <div
                                            key={idx}
                                            className="p-3 rounded-[14px] bg-agreement/10 border border-agreement/20 text-[13px] text-ink"
                                        >
                                            {kf.claim}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
