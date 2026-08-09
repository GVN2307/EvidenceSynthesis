"use client";

import React, { useMemo, useState } from 'react';
import ReactFlow, {
    Background,
    Controls,
    Node,
    Edge,
    MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { DemoSynthesis, DemoPaper } from '@/types/demo';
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
        // 1. Create Nodes (Papers)
        const initialNodes: Node[] = papers.map((paper, index) => {
            // Calculate position in a circle
            const angle = (index / papers.length) * 2 * Math.PI;
            const radius = 200;
            return {
                id: paper.id,
                data: { label: paper.title.substring(0, 30) + (paper.title.length > 30 ? "..." : "") },
                position: { x: 400 + radius * Math.cos(angle), y: 300 + radius * Math.sin(angle) },
                style: {
                    background: '#151520',
                    color: '#f8fafc',
                    border: '2px solid #3b82f6',
                    borderRadius: '12px',
                    padding: '10px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    width: 120,
                    textAlign: 'center'
                },
            };
        });

        // 2. Create Edges (Relationships)
        const initialEdges: Edge[] = [];

        // Agreement Edges
        synthesisResult.agreedFindings.forEach((finding, fIndex) => {
            const paperIds = finding.supportingPapers.filter(pid => papers.some(p => p.id === pid));
            // Connect all papers in the group
            for (let i = 0; i < paperIds.length; i++) {
                for (let j = i + 1; j < paperIds.length; j++) {
                    const id = `agreement-${fIndex}-${i}-${j}`;
                    initialEdges.push({
                        id,
                        source: paperIds[i],
                        target: paperIds[j],
                        label: 'Agrees',
                        style: { stroke: '#10b981', strokeWidth: 3 },
                        labelStyle: { fill: '#10b981', fontSize: 8, fontWeight: 'bold' },
                        animated: true
                    });
                }
            }
        });

        // Contradiction Edges
        synthesisResult.contradictions.forEach((contradiction, cIndex) => {
            if (
                papers.some(p => p.id === contradiction.paperA.id) &&
                papers.some(p => p.id === contradiction.paperB.id)
            ) {
                initialEdges.push({
                    id: `contradiction-${cIndex}`,
                    source: contradiction.paperA.id,
                    target: contradiction.paperB.id,
                    label: 'Contradicts!',
                    style: { stroke: '#ef4444', strokeWidth: 3, strokeDasharray: '5,5' },
                    labelStyle: { fill: '#ef4444', fontSize: 8, fontWeight: 'bold' },
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: '#ef4444',
                    },
                });
            }
        });

        return { nodes: initialNodes, edges: initialEdges };
    }, [synthesisResult, papers]);

    return (
        <div style={{ width: '100%', height: '100%', minHeight: '500px' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                fitView
                className="bg-[#0a0a0f]"
                proOptions={{ hideAttribution: true }}
                onNodeClick={(event, node) => {
                    const paper = papers.find(p => p.id === node.id);
                    if (paper) {
                        setSelectedPaper(paper);
                    }
                }}
            >
                <Background color="#1e293b" gap={20} />
                <Controls />
            </ReactFlow>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex flex-col gap-2 bg-[#0a0a0f]/80 p-3 rounded-lg border border-slate-800 backdrop-blur-sm z-10">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-agreement"></div>
                    <span className="text-[10px] text-slate-400">Strong Agreement</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-contradiction border-b border-dashed"></div>
                    <span className="text-[10px] text-slate-400">Direct Contradiction</span>
                </div>
            </div>

            <Dialog open={!!selectedPaper} onOpenChange={(open) => !open && setSelectedPaper(null)}>
                <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="leading-snug text-lg">{selectedPaper?.title}</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            {selectedPaper?.authors.join(", ")} • {selectedPaper?.year} • {selectedPaper?.studyType?.toUpperCase()}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-2">
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 max-h-[300px] overflow-y-auto custom-scrollbar">
                            <p className="text-sm text-slate-300 leading-relaxed max-w-full break-words">
                                {selectedPaper?.fullText
                                    ? (selectedPaper.fullText.length > 500 ? selectedPaper.fullText.substring(0, 500) + "..." : selectedPaper.fullText)
                                    : "No text available."}
                            </p>
                        </div>

                        {selectedPaper?.keyFindings && selectedPaper.keyFindings.length > 0 && (
                            <div>
                                <h4 className="font-bold text-xs text-slate-500 uppercase tracking-widest mb-2">Key Finding</h4>
                                <div className="bg-agreement/10 border border-agreement/20 p-3 rounded text-sm text-agreement">
                                    {selectedPaper.keyFindings[0].claim}
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
