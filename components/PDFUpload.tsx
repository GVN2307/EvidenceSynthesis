"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Card } from "@/components/ui/card";
import { Upload, X, FileText, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface PDFUploadProps {
    onUploadComplete: (data: any) => void;
}

export function PDFUpload({ onUploadComplete }: PDFUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [successFile, setSuccessFile] = useState<string | null>(null);

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        if (file.type !== "application/pdf") {
            setError("Please upload a valid PDF file.");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("File size exceeds 10MB limit.");
            return;
        }

        setIsUploading(true);
        setError(null);
        setUploadProgress(10); // Start progress

        const formData = new FormData();
        formData.append("file", file);

        try {
            // Simulate progress for better UX
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => Math.min(prev + 10, 90));
            }, 500);

            const response = await fetch("/api/analyze-pdf", {
                method: "POST",
                body: formData,
            });

            clearInterval(progressInterval);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to process PDF");
            }

            setUploadProgress(100);
            const data = await response.json();

            if (data.success && data.extractedData) {
                setSuccessFile(file.name);
                onUploadComplete(data.extractedData);
                // Reset after a moment so user can upload more if needed
                setTimeout(() => {
                    setSuccessFile(null);
                    setUploadProgress(0);
                    setIsUploading(false);
                }, 2000);
            } else {
                throw new Error("Invalid response format from server");
            }

        } catch (err: any) {
            console.error("Upload error:", err);
            setError(err.message || "An error occurred during upload.");
            setIsUploading(false);
            setUploadProgress(0);
        }
    }, [onUploadComplete]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf']
        },
        maxFiles: 1,
        disabled: isUploading
    });

    return (
        <div className="w-full">
            <div
                {...getRootProps()}
                className={cn(
                    "border-2 border-dashed rounded-xl p-8 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center text-center gap-4 group",
                    isDragActive ? "border-agreement bg-agreement/5" : "border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900",
                    isUploading && "pointer-events-none opacity-50",
                    error && "border-red-500/50 bg-red-500/5"
                )}
            >
                <input {...getInputProps()} />

                {isUploading ? (
                    <div className="flex flex-col items-center gap-4 w-full max-w-xs">
                        <div className="relative">
                            <Loader2 className="w-10 h-10 text-agreement animate-spin" />
                        </div>
                        <div className="space-y-2 w-full">
                            <Progress value={uploadProgress} className="h-2" />
                            <p className="text-xs text-slate-400 font-medium animate-pulse">
                                Extracting Semantic Data with Gemini 1.5 Pro...
                            </p>
                        </div>
                    </div>
                ) : successFile ? (
                    <div className="flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-300">
                        <div className="w-12 h-12 rounded-full bg-agreement/20 flex items-center justify-center text-agreement">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-agreement font-bold">Extraction Complete</p>
                            <p className="text-xs text-slate-500">{successFile}</p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
                            isDragActive ? "bg-agreement text-slate-950" : "bg-slate-800 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                        )}>
                            <Upload className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-semibold text-slate-300">
                                {isDragActive ? "Drop PDF here" : "Drag & drop research paper"}
                            </p>
                            <p className="text-xs text-slate-500">
                                Supports text, tables, and charts (Max 10MB)
                            </p>
                        </div>
                    </>
                )}
            </div>

            {error && (
                <Alert variant="destructive" className="mt-4 bg-red-500/10 border-red-500/20 text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Upload Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
        </div>
    );
}
