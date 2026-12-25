"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/store";
import { FileText, Loader2, Plus, Trash2, Lock, Upload, Cpu, Sparkles, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DemoPaper } from "@/types/demo";
import { synthesizePapersClientSide } from "@/lib/gemini-client";
import { extractTextFromPDF, extractMetadata } from "@/lib/pdf-utils";
import { fetchPaperFromUrl } from "@/lib/paper-url";

interface PaperInput {
    id: string;
    title: string;
    text: string;
    url?: string;
    urlError?: string;
    isLoading?: boolean;
}

export function ManualEntry() {
    const [papers, setPapers] = useState<PaperInput[]>([
        { id: "1", title: "", text: "" },
        { id: "2", title: "", text: "" },
    ]);
    const [apiKey, setApiKey] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [engineType, setEngineType] = useState<"gemini" | "webgpu">("gemini");
    const [progressStatus, setProgressStatus] = useState("");
    const router = useRouter();

    const envApiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const showApiKeyInput = !envApiKey;

    const addPaperToStore = useDemoStore((state) => state.addPaper);
    const setSynthesis = useDemoStore((state) => state.setSynthesis);
    const resetStore = useDemoStore((state) => state.reset);

    const addPaperInput = () => {
        if (papers.length < 5) {
            setPapers([
                ...papers,
                { id: Math.random().toString(36).substring(2, 11), title: "", text: "" },
            ]);
        }
    };

    const removePaper = (index: number) => {
        setPapers(papers.filter((_, i) => i !== index));
    };

    const updatePaper = (index: number, field: keyof PaperInput, value: string | boolean) => {
        const newPapers = [...papers];
        newPapers[index] = {
            ...newPapers[index],
            [field]: value,
        };
        setPapers(newPapers);
    };

    const handleUrlFetch = async (index: number) => {
        const rawUrl = papers[index]?.url || "";
        const updated = [...papers];
        updated[index] = { ...updated[index], isLoading: true, urlError: undefined };
        setPapers(updated);

        try {
            const fetched = await fetchPaperFromUrl(rawUrl);
            setPapers((prev) => {
                const next = [...prev];
                next[index] = {
                    ...next[index],
                    title: next[index].title || fetched.title,
                    text: fetched.text,
                    url: fetched.canonicalUrl,
                    urlError: undefined,
                    isLoading: false,
                };
                return next;
            });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setPapers((prev) => {
                const next = [...prev];
                next[index] = {
                    ...next[index],
                    urlError: errorMessage,
                    isLoading: false,
                };
                return next;
            });
        }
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

            const newPapers = [...papers];
            newPapers[index] = {
                ...newPapers[index],
                text,
                title: newPapers[index].title || metadata.title,
                isLoading: false,
            };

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
        setProgressStatus("Preparing papers...");
        try {
            const validPapers = papers.filter((p) => p.text.length > 50);

            if (validPapers.length < 2) {
                alert("Please add at least 2 papers with sufficient content to analyze.");
                setIsProcessing(false);
                return;
            }

            if (engineType === "gemini" && showApiKeyInput && !apiKey) {
                alert("Please enter a Gemini API Key to proceed.");
                setIsProcessing(false);
                return;
            }

            const demoPapers: DemoPaper[] = validPapers.map((p, i) => ({
                id: `p${i + 1}`,
                title: p.title || `Paper ${i + 1}`,
                fullText: p.text,
                authors: ["User Submitted"],
                year: new Date().getFullYear(),
                studyType: "review",
                sampleSize: 0,
                population: "Unknown",
                keyFindings: [],
                methodology: "Manual Entry",
                limitations: [],
            }));

            resetStore();

            const result = await synthesizePapersClientSide(
                demoPapers,
                "Manual Synthesis",
                apiKey,
                engineType,
                (status) => setProgressStatus(status)
            );

            result.papers.forEach((p) => addPaperToStore(p));
            setSynthesis(result);

            router.push("/dashboard");
        } catch (err) {
            console.error("Synthesis failed", err);
            const errorMessage = err instanceof Error ? err.message : String(err);
            alert(`Synthesis Error: ${errorMessage}\n\nPlease check console for full details.`);
        } finally {
            setIsProcessing(false);
            setProgressStatus("");
        }
    };

    const readyCount = papers.filter((p) => p.text.length > 50).length;

    return (
        <div className="space-y-6 w-full">
            {/* Engine & Controls Bar */}
            <div className="chronis-panel rounded-[28px] p-6 md:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="flex-1 w-full space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setEngineType("gemini")}
                            className={`inline-flex items-center gap-2 px-4 h-11 rounded-[14px] text-[14px] font-medium transition-all ${
                                engineType === "gemini"
                                    ? "bg-violet/20 text-ink border border-violet-2/60 shadow-[inset_0_1px_0_oklch(1_0_0/0.12)]"
                                    : "chronis-recess text-ink-3 hover:text-ink-2"
                            }`}
                        >
                            <Sparkles className="w-4 h-4 text-violet-3" />
                            Gemini 3.8 Flash
                        </button>
                        <button
                            type="button"
                            onClick={() => setEngineType("webgpu")}
                            className={`inline-flex items-center gap-2 px-4 h-11 rounded-[14px] text-[14px] font-medium transition-all ${
                                engineType === "webgpu"
                                    ? "bg-violet/20 text-ink border border-violet-2/60 shadow-[inset_0_1px_0_oklch(1_0_0/0.12)]"
                                    : "chronis-recess text-ink-3 hover:text-ink-2"
                            }`}
                        >
                            <Cpu className="w-4 h-4 text-violet-3" />
                            Local WebGPU (Qwen 3.5 0.8B)
                        </button>
                    </div>

                    {engineType === "gemini" && showApiKeyInput && (
                        <div className="max-w-md space-y-2">
                            <input
                                type="password"
                                placeholder="Paste your Gemini API key"
                                className="chronis-input w-full h-12 rounded-[14px] px-4 text-[14px]"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                            />
                            <p className="text-[12px] text-ink-3">
                                Stays strictly in your browser. Get a free key at{" "}
                                <a
                                    href="https://aistudio.google.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-violet-3 underline underline-offset-4 hover:text-ink transition-colors"
                                >
                                    Google AI Studio
                                </a>
                                .
                            </p>
                        </div>
                    )}

                    {engineType === "webgpu" && (
                        <p className="text-[13px] text-ink-2 max-w-2xl">
                            Runs locally on your GPU via MLC WebLLM. First run downloads and caches ~600MB in browser storage. Works best in Chrome, Edge, or Opera.
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-4 self-end lg:self-center">
                    <span className="font-mono-tabular text-[13px] text-ink-3 whitespace-nowrap">
                        {papers.length}/5 papers
                    </span>
                    <button
                        type="button"
                        onClick={addPaperInput}
                        disabled={papers.length >= 5 || isProcessing}
                        className="chronis-btn-dark h-11 px-4 text-[14px]"
                    >
                        <Plus className="w-4 h-4" />
                        Add paper
                    </button>
                </div>
            </div>

            {/* Paper Input Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {papers.map((paper, index) => (
                    <div
                        key={paper.id}
                        className="chronis-panel rounded-[24px] p-6 space-y-4 flex flex-col"
                    >
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2.5 text-ink-2">
                                <span className="font-mono-tabular text-[12px] px-2.5 py-1 rounded-full chronis-recess text-violet-3">
                                    0{index + 1}
                                </span>
                                <span className="text-[14px] font-medium text-ink">
                                    Source Paper
                                </span>
                            </div>
                            {papers.length > 2 && (
                                <button
                                    type="button"
                                    onClick={() => removePaper(index)}
                                    className="p-2 rounded-xl text-ink-3 hover:text-contradiction hover:bg-contradiction/10 transition-colors"
                                    aria-label={`Remove paper ${index + 1}`}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="text"
                                placeholder="Paper title"
                                className="chronis-input flex-1 h-12 rounded-[14px] px-4 text-[14px]"
                                value={paper.title}
                                onChange={(e) => updatePaper(index, "title", e.target.value)}
                            />
                            <div>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => handleFileUpload(index, e)}
                                    className="hidden"
                                    id={`file-upload-${paper.id}`}
                                />
                                <label
                                    htmlFor={`file-upload-${paper.id}`}
                                    className="chronis-btn-dark h-12 px-4 text-[13px] cursor-pointer whitespace-nowrap"
                                >
                                    <Upload className="w-3.5 h-3.5 text-violet-3" />
                                    PDF
                                </label>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex flex-col sm:flex-row gap-2.5">
                                <div className="relative flex-1">
                                    <Link2 className="w-3.5 h-3.5 text-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="url"
                                        placeholder="Paste arXiv, DOI, PubMed, PMC, or direct .pdf link"
                                        className="chronis-input w-full h-10 rounded-[12px] pl-9 pr-3 text-[13px]"
                                        value={paper.url || ""}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setPapers((prev) => {
                                                const next = [...prev];
                                                next[index] = { ...next[index], url: value, urlError: undefined };
                                                return next;
                                            });
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleUrlFetch(index);
                                            }
                                        }}
                                        disabled={paper.isLoading}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleUrlFetch(index)}
                                    disabled={paper.isLoading || !(paper.url || "").trim()}
                                    className="chronis-btn-dark h-10 px-4 text-[12.5px] rounded-[12px] whitespace-nowrap"
                                >
                                    {paper.isLoading ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-3" />
                                    ) : (
                                        <span>Fetch</span>
                                    )}
                                </button>
                            </div>
                            {paper.urlError && (
                                <p className="text-[12px] text-contradiction leading-snug">
                                    {paper.urlError}
                                </p>
                            )}
                        </div>

                        <div className="relative flex-1">
                            <textarea
                                placeholder="Paste abstract, results, or full paper text..."
                                className="chronis-input w-full min-h-[180px] rounded-[16px] p-4 text-[14px] leading-[1.6] resize-y custom-scrollbar"
                                value={paper.text}
                                onChange={(e) => updatePaper(index, "text", e.target.value)}
                                disabled={paper.isLoading}
                            />

                            {paper.isLoading && (
                                <div className="absolute inset-0 rounded-[16px] bg-[#050505]/85 flex flex-col items-center justify-center gap-2.5 z-10">
                                    <Loader2 className="w-6 h-6 animate-spin text-violet-2" />
                                    <span className="text-[13px] text-ink-2">Extracting PDF text...</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between text-[12px] text-ink-3">
                            <span className="flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5" />
                                {paper.text.length > 50 ? "Ready for synthesis" : "Needs 50+ characters"}
                            </span>
                            <span className="font-mono-tabular">{paper.text.length} chars</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Action Bar */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[13px] text-ink-3">
                    <Lock className="w-3.5 h-3.5 text-violet-3" />
                    <span>All parsing and synthesis executes client-side in your browser.</span>
                </div>

                <div className="flex flex-col items-center sm:items-end gap-3 w-full sm:w-auto">
                    <button
                        type="button"
                        disabled={readyCount < 2 || isProcessing}
                        onClick={handleStartAnalysis}
                        className="chronis-btn w-full sm:w-auto px-8 h-[54px] text-[15px]"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Synthesizing...</span>
                            </>
                        ) : (
                            <span>Synthesize {readyCount} papers</span>
                        )}
                    </button>

                    {isProcessing && progressStatus && (
                        <p className="font-mono-tabular text-[12px] text-violet-3 bg-slab px-4 py-2 rounded-xl border border-line/60">
                            {progressStatus}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
