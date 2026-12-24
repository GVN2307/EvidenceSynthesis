"use client";

import { useEffect, useState } from "react";
import { X, ArrowRight, MousePointer2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const steps = [
    {
        content: "Start by adding 2–5 research papers on the home page. PDFs and pasted abstracts both work.",
    },
    {
        content: "The Agreement Map connects consensus claims in emerald and conflicts in rose.",
    },
    {
        content: "Open Contradictions to inspect full evidence quotes, root causes, and proposed resolutions.",
    },
    {
        content: "Toggle What-If in the top bar to exclude any study and watch confidence shift live.",
    },
];

export function TourMode() {
    const [currentStep, setCurrentStep] = useState(-1);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const hasSeenTour = localStorage.getItem("hasSeenTour");
        if (!hasSeenTour) {
            setMounted(true);
            setTimeout(() => setCurrentStep(0), 900);
        }
    }, []);

    if (currentStep === -1 || !mounted) return null;

    const step = steps[currentStep];

    const dismiss = () => {
        localStorage.setItem("hasSeenTour", "true");
        setCurrentStep(-1);
    };

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            dismiss();
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] pointer-events-none">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 18 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm pointer-events-auto"
                >
                    <div className="chronis-metal rounded-[24px] p-6 space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2 text-[12px] font-mono-tabular text-violet-3">
                                <MousePointer2 className="w-3.5 h-3.5" />
                                <span>
                                    Guide · {currentStep + 1}/{steps.length}
                                </span>
                            </div>
                            <button
                                onClick={dismiss}
                                className="text-ink-3 hover:text-ink transition-colors"
                                aria-label="Close guide"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="text-[14px] text-ink-2 leading-[1.58]">
                            {step.content}
                        </p>

                        <div className="flex justify-between items-center pt-1">
                            <button
                                onClick={dismiss}
                                className="text-[12px] text-ink-3 hover:text-ink transition-colors"
                            >
                                Skip
                            </button>
                            <button
                                onClick={handleNext}
                                className="chronis-btn !min-h-[38px] !px-4 !rounded-[12px] text-[13px]"
                            >
                                {currentStep === steps.length - 1 ? "Done" : "Next"}
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
