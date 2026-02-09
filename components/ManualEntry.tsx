"use client";

import React, { useState } from "react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { Card } from "@/components/ui/card";
import { FileText, Loader2, Plus, Trash2, Upload, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUploadPapers } from "@/hooks/useAnalysis";
import { useRouter } from "next/navigation";
import { Paper, PaperMetadata } from "@/types";
import { PDFUpload } from "./PDFUpload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2 } from "lucide-react";

interface PaperInput {
    id: string; // Added ID for key
    title: string;
    text: string;
    isPdf?: boolean;
    metadata?: PaperMetadata;
    tables?: any[];
    figures?: any[];
    key_findings?: string[];
}

export function ManualEntry() {
    const [papers, setPapers] = useState<PaperInput[]>([
        { id: "1", title: "", text: "" }
    ]);
    const [activeTab, setActiveTab] = useState<string>("upload");
    const [isProcessing, setIsProcessing] = useState(false);
    const uploadMutation = useUploadPapers();
    const router = useRouter();
    const { setUIState } = useAnalysisStore();

    const addPaper = () => {
        if (papers.length < 5) {
            setPapers([...papers, { id: Math.random().toString(36).substr(2, 9), title: "", text: "" }]);
            setActiveTab("manual");
        }
    };

    const removePaper = (index: number) => {
        setPapers(papers.filter((_, i) => i !== index));
    };

    const updatePaper = (index: number, field: keyof PaperInput, value: string) => {
        const newPapers = [...papers];
        // @ts-ignore
        newPapers[index][field] = value;
        setPapers(newPapers);
    };

    const handlePdfUpload = (data: any) => {
        console.log("PDF Upload Data:", data);
        // Add a new paper with the extracted data
        const newPaper: PaperInput = {
            id: Math.random().toString(36).substr(2, 9),
            title: data.metadata?.title || "Uploaded PDF",
            text: data.full_text || "",
            isPdf: true,
            metadata: data.metadata,
            tables: data.tables,
            figures: data.figures,
            key_findings: data.key_findings
        };

        // If the first paper is empty, replace it. Otherwise add new.
        if (papers.length === 1 && !papers[0].title && !papers[0].text) {
            setPapers([newPaper]);
        } else if (papers.length < 5) {
            setPapers([...papers, newPaper]);
        }
    };

    const handleStartAnalysis = async () => {
        setIsProcessing(true);
        try {
            const validPapers = papers.filter(p => p.text.length > 50);

            if (validPapers.length < 2) {
                alert("Please add at least 2 papers with sufficient content to analyze.");
                setIsProcessing(false);
                return;
            }

            const formattedData: Partial<Paper>[] = validPapers.map(p => ({
                extractedText: p.text,
                metadata: p.metadata || {
                    paper_id: Math.random().toString(36).substring(7),
                    title: p.title || "Untitled Paper",
                    authors: ["Unknown"],
                    year: new Date().getFullYear(),
                    text_length: p.text.length
                },
                tables: p.tables || [],
                figures: p.figures || [],
                key_findings: p.key_findings || []
            }));

            const { analysisId } = await uploadMutation.mutateAsync(formattedData);
            router.push(`/dashboard?id=${analysisId}`);
            setUIState({ isAnalyzing: false });
        } catch (err) {
            console.error(err);
            alert("Failed to start analysis. Ensure you are using the Vercel URL for live synthesis.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-6 w-full max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/50 p-6 rounded-xl border border-slate-800 gap-4">
                <div>
                    <h3 className="text-xl font-bold text-white mb-1">Upload Research</h3>
                    <p className="text-sm text-slate-400">Add 2-5 papers to generate a multimodal synthesis.</p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {papers.length}/5 Papers Added
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={addPaper}
                        disabled={papers.length >= 5 || isProcessing}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Text Entry
                    </Button>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-slate-900/50 p-1 rounded-lg mb-6">
                    <TabsTrigger value="upload" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                        <Upload className="w-4 h-4 mr-2" />
                        PDF Upload (Multimodal)
                    </TabsTrigger>
                    <TabsTrigger value="manual" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                        <Type className="w-4 h-4 mr-2" />
                        Manual Text Entry
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Upload New Paper</h4>
                            <PDFUpload onUploadComplete={handlePdfUpload} />
                            <p className="text-xs text-slate-500 italic">
                                * Uses Gemini Vision to extract tables and charts automatically.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Current Queue</h4>
                            {papers.length === 0 || (papers.length === 1 && !papers[0].title && !papers[0].text) ? (
                                <div className="h-40 flex items-center justify-center border border-dashed border-slate-800 rounded-xl bg-slate-900/20 text-slate-500 text-sm">
                                    No papers added yet.
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                                    {papers.map((paper, index) => (
                                        <div key={paper.id} className="flex items-center justify-between p-3 bg-slate-900 border border-slate-800 rounded-lg group">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className={cn("p-2 rounded-full", paper.isPdf ? "bg-agreement/10 text-agreement" : "bg-blue-500/10 text-blue-400")}>
                                                    {paper.isPdf ? <FileText className="w-4 h-4" /> : <Type className="w-4 h-4" />}
                                                </div>
                                                <div className="truncate">
                                                    <p className="text-sm font-medium text-white truncate max-w-[180px]">{paper.title || "Untitled Entry"}</p>
                                                    <p className="text-[10px] text-slate-500">{paper.text.length} chars • {paper.tables?.length || 0} Tables</p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removePaper(index)}
                                                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="manual" className="space-y-4">
                    {papers.map((paper, index) => (
                        <Card key={paper.id} className="p-6 bg-slate-900 border-slate-800 space-y-4">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-agreement">
                                    <FileText className="w-4 h-4" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Paper #{index + 1}</span>
                                </div>
                                {papers.length > 1 && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removePaper(index)}
                                        className="text-slate-500 hover:text-contradiction"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>

                            <input
                                type="text"
                                placeholder="Paper Title (e.g., The Impact of Caffeine...)"
                                className="w-full bg-slate-950 border border-slate-800 rounded-md px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-agreement/50"
                                value={paper.title}
                                onChange={(e) => updatePaper(index, "title", e.target.value)}
                            />

                            <Textarea
                                placeholder="Paste the full text or key sections here (Abstract, Results, etc.)..."
                                className="min-h-[200px] bg-slate-950 border-slate-800 text-slate-300 font-sans leading-relaxed"
                                value={paper.text}
                                onChange={(e) => updatePaper(index, "text", e.target.value)}
                            />

                            <div className="flex justify-end">
                                <span className="text-[10px] text-slate-500 uppercase">
                                    {paper.text.length} Characters
                                </span>
                            </div>
                        </Card>
                    ))}
                </TabsContent>
            </Tabs>

            <div className="flex justify-center pt-8 border-t border-slate-800/50">
                <Button
                    size="lg"
                    className="bg-agreement text-slate-950 font-bold px-12 py-6 text-lg hover:bg-agreement/90 transition-transform hover:scale-105 shadow-[0_0_20px_-5px_rgba(0,255,157,0.3)]"
                    disabled={papers.filter(p => p.text.length > 50).length < 2 || isProcessing}
                    onClick={handleStartAnalysis}
                >
                    {isProcessing ? (
                        <div className="flex items-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Processing Synthesis...</span>
                        </div>
                    ) : (
                        "Synthesize Evidence"
                    )}
                </Button>
            </div>

        </div>
    );
}

function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}
