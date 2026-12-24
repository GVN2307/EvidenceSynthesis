"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowDown, Beaker, Shield, SlidersHorizontal, Zap } from "lucide-react";
import { ManualEntry } from "@/components/ManualEntry";
import { useDemoStore } from "@/lib/store";

export default function Home() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <main className="min-h-screen bg-transparent text-ink relative">
            {/* Fixed Veil Navigation */}
            <header
                className={`fixed top-0 inset-x-0 z-50 h-[76px] transition-colors duration-300 ${
                    scrolled ? "chronis-veil" : ""
                }`}
            >
                <div className="max-w-[1680px] mx-auto h-full px-[var(--edge)] flex items-center justify-between gap-6">
                    <div className="flex items-center gap-10">
                        <a
                            href="#"
                            className="font-display text-[21px] font-semibold tracking-[-0.045em] text-ink whitespace-nowrap"
                        >
                            Evidence<span className="text-violet-2">.</span>
                        </a>
                        <nav className="hidden md:flex items-center gap-8 text-[16px] font-medium text-ink-2">
                            <a href="#workspace" className="hover:text-ink transition-colors">
                                Workspace
                            </a>
                            <a href="#capabilities" className="hover:text-ink transition-colors">
                                Capabilities
                            </a>
                        </nav>
                    </div>

                    <QuickDemoButton compact />
                </div>
            </header>

            {/* Asymmetric Editorial Hero */}
            <section className="relative pt-[clamp(124px,16svh,180px)] pb-[clamp(72px,10svh,120px)] px-[var(--edge)] overflow-hidden">
                <div className="max-w-[1680px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-end">
                    <div className="lg:col-span-8 space-y-6">
                        <p className="text-[15px] text-ink-3 font-medium tracking-[-0.01em] flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-violet-2 shadow-[0_0_12px_var(--violet)]" />
                            Hybrid client-side synthesis · Zero server storage
                        </p>

                        <h1 className="font-display font-medium text-[clamp(48px,7.6vw,116px)] leading-[0.95] tracking-[-0.045em] text-ink">
                            Reconcile
                            <br />
                            <span className="text-violet-3">conflicting</span>
                            <br />
                            evidence.
                        </h1>
                    </div>

                    <div className="lg:col-span-4 space-y-7 pb-2">
                        {/* Subtle orbital evidence motif */}
                        <div className="hidden lg:flex justify-start pb-2" aria-hidden="true">
                            <svg width="168" height="168" viewBox="0 0 168 168" className="opacity-85">
                                <circle cx="84" cy="84" r="76" fill="none" stroke="oklch(0.34 0.035 293 / 0.55)" strokeWidth="1" />
                                <circle cx="84" cy="84" r="52" fill="none" stroke="oklch(0.54 0.24 293 / 0.45)" strokeWidth="1" strokeDasharray="3 6" />
                                <circle cx="84" cy="84" r="24" fill="oklch(0.215 0.028 293)" stroke="oklch(0.702 0.165 293 / 0.65)" strokeWidth="1.2" />
                                <line x1="84" y1="60" x2="128" y2="48" stroke="#10b981" strokeWidth="1.4" opacity="0.75" />
                                <line x1="84" y1="108" x2="42" y2="122" stroke="#ec6b7c" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.8" />
                                <line x1="106" y1="90" x2="138" y2="112" stroke="oklch(0.702 0.165 293)" strokeWidth="1.2" opacity="0.65" />
                                <circle cx="128" cy="48" r="5" fill="#10b981" />
                                <circle cx="42" cy="122" r="5" fill="#ec6b7c" />
                                <circle cx="138" cy="112" r="4" fill="oklch(0.811 0.101 293)" />
                                <circle cx="84" cy="84" r="4" fill="oklch(0.962 0.012 293)" />
                            </svg>
                        </div>

                        <p className="text-[clamp(18px,1.4vw,21px)] leading-[1.52] text-ink-2 max-w-[26em]">
                            Turn contradictory clinical trials and research papers into one structured <span className="chronis-mark">agreement map</span> — entirely in your browser.
                        </p>

                        <div className="flex flex-wrap items-center gap-4">
                            <QuickDemoButton />
                            <a
                                href="#workspace"
                                className="inline-flex items-center gap-2 px-5 h-[52px] rounded-full text-[15px] font-medium text-ink-2 hover:text-ink transition-colors"
                            >
                                Custom papers
                                <ArrowDown className="w-4 h-4" />
                            </a>
                        </div>

                        <p className="text-[14px] text-ink-3 font-mono-tabular">
                            3 pre-loaded RCT &amp; cohort studies · Caffeine &amp; Cognition
                        </p>
                    </div>
                </div>
            </section>

            {/* Manual Entry Workbench */}
            <section id="workspace" className="scroll-mt-28 py-[var(--gap)] px-[var(--edge)]">
                <div className="max-w-[1680px] mx-auto">
                    <div className="max-w-2xl mb-14 space-y-4">
                        <h2 className="font-display font-medium text-[clamp(34px,4.6vw,68px)] leading-[1.02] tracking-[-0.042em] text-ink">
                            Your papers, synthesized quietly.
                        </h2>
                        <p className="text-[18px] leading-[1.55] text-ink-2">
                            Paste abstracts or upload PDFs below. Run locally via WebGPU or with your own Gemini API key.
                        </p>
                    </div>

                    <ManualEntry />
                </div>
            </section>

            {/* Capabilities Grid (Chronis "Doors") */}
            <section id="capabilities" className="scroll-mt-28 py-[var(--gap)] px-[var(--edge)]">
                <div className="max-w-[1680px] mx-auto">
                    <div className="max-w-2xl mb-14 space-y-4">
                        <h2 className="font-display font-medium text-[clamp(34px,4.6vw,68px)] leading-[1.02] tracking-[-0.042em] text-ink">
                            Three lenses on the same literature.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                num: "01",
                                icon: Beaker,
                                title: "Contradiction Maps",
                                body: "Surface every conflicting finding across studies with direct evidence quotes and root-cause framing.",
                                accent: "text-contradiction",
                            },
                            {
                                num: "02",
                                icon: Shield,
                                title: "Bias & Quality",
                                body: "Compare study designs, sample sizes, and risk-of-bias flags side by side without leaving the canvas.",
                                accent: "text-violet-3",
                            },
                            {
                                num: "03",
                                icon: SlidersHorizontal,
                                title: "What-If Analysis",
                                body: "Exclude any study in real time to watch consensus edges, active contradictions, and confidence shift.",
                                accent: "text-agreement",
                            },
                        ].map((item) => {
                            const Icon = item.icon;
                            return (
                                <article
                                    key={item.num}
                                    className="chronis-metal rounded-[28px] p-8 md:p-9 flex flex-col justify-between gap-10 group transition-transform duration-300 hover:-translate-y-1"
                                >
                                    <div className="flex items-center justify-between">
                                        <Icon className={`w-6 h-6 ${item.accent}`} strokeWidth={1.75} />
                                        <span className="font-mono-tabular text-[13px] text-ink-3">{item.num}</span>
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="font-display text-[clamp(24px,2.2vw,32px)] font-medium tracking-[-0.03em] leading-[1.12] text-ink transition-transform duration-300 group-hover:translate-x-1.5">
                                            {item.title}
                                        </h3>
                                        <p className="text-[16px] leading-[1.58] text-ink-2">
                                            {item.body}
                                        </p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="mt-12 px-[var(--edge)] py-14 border-t border-[oklch(0.34_0.035_293/0.4)]">
                <div className="max-w-[1680px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-1.5">
                        <p className="font-display text-[19px] font-semibold tracking-[-0.04em] text-ink">
                            Evidence<span className="text-violet-2">.</span>
                        </p>
                        <p className="text-[14px] text-ink-3">
                            Client-side evidence synthesis · Gemini 3.8 Flash &amp; WebGPU (Qwen 3.5 0.8B)
                        </p>
                    </div>
                    <p className="font-mono-tabular text-[13px] text-ink-3">
                        So no research becomes fragmented.
                    </p>
                </div>
            </footer>
        </main>
    );
}

function QuickDemoButton({ compact = false }: { compact?: boolean }) {
    const [isSeeding, setIsSeeding] = useState(false);
    const router = useRouter();
    const loadDemoData = useDemoStore((state) => state.loadDemoData);

    const handleDemo = () => {
        setIsSeeding(true);
        setTimeout(() => {
            loadDemoData();
            router.push("/dashboard");
        }, 650);
    };

    if (compact) {
        return (
            <button
                onClick={handleDemo}
                disabled={isSeeding}
                className="chronis-btn !min-h-[44px] !px-5 !rounded-[14px] text-[14px]"
            >
                {isSeeding ? (
                    <>
                        <Zap className="w-3.5 h-3.5 animate-spin" />
                        <span>Loading...</span>
                    </>
                ) : (
                    <>
                        <span>Launch demo</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </>
                )}
            </button>
        );
    }

    return (
        <button
            onClick={handleDemo}
            disabled={isSeeding}
            className="chronis-btn text-[16px] px-7 h-[54px] group"
        >
            {isSeeding ? (
                <>
                    <Zap className="w-4 h-4 animate-spin" />
                    <span>Initializing synthesis...</span>
                </>
            ) : (
                <>
                    <span>Launch instant demo</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </>
            )}
        </button>
    );
}
