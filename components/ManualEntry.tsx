"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { FileText, Loader2, Plus, Trash2, Type, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { DemoPaper } from "@/types/demo";
import { synthesizePapersClientSide } from "@/lib/gemini-client";
import { extractTextFromPDF, extractMetadata } from "@/lib/pdf-utils";

interface PaperInput {
    id: string;
    title: string;
    text: string;
    isLoading?: boolean;
}

export function ManualEntry() {
    const [papers, setPapers] = useState<PaperInput[]>([
        { id: "1", title: "", text: "" }
    ]);
    const [apiKey, setApiKey] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const router = useRouter();

    const envApiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const showApiKeyInput = !envApiKey;

    // Store actions
    const setStorePapers = useDemoStore((state) => state.loadDemoData); // We might need a proper setPapers action, but loadDemoData is for demo.
    // Actually we need to add papers to store. 
    // Let's use the persistence of the store.
    const addPaperToStore = useDemoStore((state) => state.addPaper);
    const setSynthesis = useDemoStore((state) => state.setSynthesis);
    const resetStore = useDemoStore((state) => state.reset);

    const addPaperInput = () => {
        if (papers.length < 5) {
            setPapers([...papers, { id: Math.random().toString(36).substr(2, 9), title: "", text: "" }]);
        }
    };

    const removePaper = (index: number) => {
        setPapers(papers.filter((_, i) => i !== index));
    };

    const updatePaper = (index: number, field: keyof PaperInput, value: any) => {
        const newPapers = [...papers];
        // @ts-ignore
        newPapers[index][field] = value;
        setPapers(newPapers);
    };

    const handleFileUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type !== "application/pdf") {
            alert("Please upload a PDF file.");
            return;
        }

        updatePaper(index, "isLoading", true);

        try {
            const text = await extractTextFromPDF(file);
            const metadata = extractMetadata(file);

            // Update paper with extracted text
            const newPapers = [...papers];
            // @ts-ignore
            newPapers[index].text = text;

            // Auto-fill title if empty
            // @ts-ignore
            if (!newPapers[index].title) {
                // @ts-ignore
                newPapers[index].title = metadata.title;
            }
            // @ts-ignore
            newPapers[index].isLoading = false;

            setPapers(newPapers);
        } catch (err) {
            console.error("PDF Parsing failed", err);
            const errorMessage = err instanceof Error ? err.message : String(err);
            alert(`PDF Error: ${errorMessage}\n\nPlease check console for details or copy text manually.`);
            updatePaper(index, "isLoading", false);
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

            if (showApiKeyInput && !apiKey) {
                alert("Please enter a Gemini API Key to proceed.");
                setIsProcessing(false);
                return;
            }

            // Convert to DemoPaper format
            const demoPapers: DemoPaper[] = validPapers.map((p, i) => ({
                id: p.id,
                title: p.title || `Paper ${i + 1}`,
                fullText: p.text,
                authors: ["User Submitted"],
                year: new Date().getFullYear(),
                studyType: 'review', // Default fallback
                sampleSize: 0,
                population: "Unknown",
                keyFindings: [],
                methodology: "Manual Entry",
                limitations: []
            }));

            // Reset store and add new papers
            resetStore();
            demoPapers.forEach(p => addPaperToStore(p));

            // Run Client-Side Synthesis
            const result = await synthesizePapersClientSide(demoPapers, "Manual Synthesis", apiKey);
            setSynthesis(result);

            router.push('/dashboard');
        } catch (err) {
            console.error("Synthesis failed", err);
            const errorMessage = err instanceof Error ? err.message : String(err);
            alert(`Synthesis Error: ${errorMessage}\n\nPlease check console for full details.`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-6 w-full max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/50 p-6 rounded-xl border border-slate-800 gap-4">
                <div>
                    <h3 className="text-xl font-bold text-white mb-1">Manual Research Entry</h3>
                    <p className="text-sm text-slate-400">Add 2-5 papers to generate a synthesis (Client-Side).</p>
                    {showApiKeyInput && (
                        <div className="mt-4">
                            <input
                                type="password"
                                placeholder="Enter Gemini API Key (Required)"
                                className="bg-slate-950 border border-slate-800 rounded-md px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-agreement/50 w-full max-w-xs"
                                value={apiKey}
                                onChange={e => setApiKey(e.target.value)}
                            />
                            <p className="text-[10px] text-slate-500 mt-1">
                                Key is only used for this session and not stored.
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {papers.length}/5 Papers Added
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={addPaperInput}
                        disabled={papers.length >= 5 || isProcessing}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Entry
                    </Button>
                </div>
            </div>

            <div className="space-y-4">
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

                        <div className="flex gap-4">
                            <input
                                type="text"
                                placeholder="Paper Title (e.g., The Impact of Caffeine...)"
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-md px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-agreement/50"
                                value={paper.title}
                                onChange={(e) => updatePaper(index, "title", e.target.value)}
                            />
                            <div className="relative">
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => handleFileUpload(index, e)}
                                    className="hidden"
                                    id={`file-upload-${paper.id}`}
                                />
                                <label
                                    htmlFor={`file-upload-${paper.id}`}
                                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase rounded cursor-pointer transition-colors"
                                >
                                    <FileText className="w-4 h-4" />
                                    Upload PDF
                                </label>
                            </div>
                        </div>

                        <div className="relative">
                            <Textarea
                                placeholder="Paste text OR upload a PDF above..."
                                className="min-h-[200px] bg-slate-950 border-slate-800 text-slate-300 font-sans leading-relaxed"
                                value={paper.text}
                                onChange={(e) => updatePaper(index, "text", e.target.value)}
                                disabled={paper.isLoading}
                            />

                            {paper.isLoading && (
                                <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center rounded-lg z-10">
                                    <div className="flex flex-col items-center gap-2">
                                        <Loader2 className="w-8 h-8 animate-spin text-agreement" />
                                        <span className="text-sm font-bold text-white">Extracting Text from PDF...</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end">
                            <span className="text-[10px] text-slate-500 uppercase">
                                {paper.text.length} Characters
                            </span>
                        </div>
                    </Card>
                ))}
            </div>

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
                            <span>Synthesizing (Client-Side)...</span>
                        </div>
                    ) : (
                        "Synthesize Evidence"
                    )}
                </Button>
            </div>

            <div className="flex items-center justify-center gap-2 text-slate-500 text-xs mt-4">
                <AlertCircle className="w-3 h-3" />
                <span>Process runs entirely in your browser. API Key required for manual entry.</span>
            </div>

        </div>
    );
}

function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}
