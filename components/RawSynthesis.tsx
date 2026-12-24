"use client";

import { DemoSynthesis } from "@/types/demo";
import { buildCsvExport, buildMarkdownReport } from "@/lib/synthesis-utils";
import { Copy, FileDown, Code, CheckCircle2, Table2 } from "lucide-react";
import { useState } from "react";

interface RawSynthesisProps {
    result: DemoSynthesis;
}

export function RawSynthesis({ result }: RawSynthesisProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(JSON.stringify(result, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const mdContent = buildMarkdownReport(result);
        const blob = new Blob([mdContent], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `synthesis-${result.id}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleDownloadCsv = () => {
        const csvContent = buildCsvExport(result);
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `synthesis-${result.id}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="chronis-panel rounded-[28px] overflow-hidden">
            <div className="px-6 py-4 border-b border-line/40 flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2.5">
                    <Code className="w-4 h-4 text-violet-3" />
                    <span className="text-[13px] font-medium text-ink">
                        Synthesis JSON
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleCopy}
                        className="chronis-btn-dark h-9 px-3.5 text-[12px] rounded-[12px]"
                    >
                        {copied ? (
                            <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-agreement" />
                                <span className="text-agreement">Copied</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy JSON</span>
                            </>
                        )}
                    </button>
                    <button
                        onClick={handleDownload}
                        className="chronis-btn-dark h-9 px-3.5 text-[12px] rounded-[12px]"
                    >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Download .md</span>
                    </button>
                    <button
                        onClick={handleDownloadCsv}
                        className="chronis-btn-dark h-9 px-3.5 text-[12px] rounded-[12px]"
                    >
                        <Table2 className="w-3.5 h-3.5" />
                        <span>Download .csv</span>
                    </button>
                </div>
            </div>
            <div className="p-6">
                <pre className="chronis-recess p-5 rounded-[18px] overflow-x-auto custom-scrollbar max-h-[640px]">
                    <code className="text-[12px] md:text-[13px] font-mono-tabular text-ink-2 leading-[1.6]">
                        {JSON.stringify(result, null, 2)}
                    </code>
                </pre>
            </div>
        </div>
    );
}
