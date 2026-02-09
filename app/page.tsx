"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Zap, Beaker, Shield, Rocket, ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { ManualEntry } from "@/components/ManualEntry";

export default function Home() {
    return (
        <main className="min-h-screen bg-[#050505] text-white">
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-6 overflow-hidden">
                <div className="max-w-5xl mx-auto relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agreement/10 border border-agreement/20 text-agreement text-xs font-bold mb-6 animate-fade-in">
                        <Zap className="w-3 h-3" />
                        <span>HACKATHON DEMO MODE ACTIVE</span>
                    </div>

                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9]">
                        RECONCILE <br />
                        <span className="text-agreement">CONFLICTING</span> <br />
                        EVIDENCE.
                    </h1>

                    <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium">
                        AI-powered synthesis that transforms contradictory research papers into a single, unified agreement map.
                    </p>

                    <div className="flex flex-col items-center gap-6">
                        {/* MASSIVE CALL TO ACTION */}
                        <QuickDemoButton />

                        <p className="text-slate-500 text-sm font-bold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-agreement animate-pulse" />
                            Pre-loaded with 3 Clinical Trial Papers on Caffeine & Cognition
                        </p>
                    </div>
                </div>
            </section>



            {/* Manual Entry Section */}
            <section className="py-24 px-6 relative">
                <div className="max-w-5xl mx-auto">
                    <div className="mb-16 text-center">
                        <h2 className="text-3xl font-bold mb-4">Custom Research Analysis</h2>
                        <p className="text-slate-400">Paste paper text below for real-time AI synthesis.</p>
                    </div>

                    <ManualEntry />
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 px-6 bg-gradient-to-t from-slate-950 to-transparent">
                <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8">
                    <div className="bg-slate-900/50 border-slate-800 p-8 rounded-3xl border">
                        <Beaker className="w-10 h-10 text-agreement mb-6" />
                        <h3 className="text-xl font-bold mb-3">CONTRADICTION MAPS</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">Visualizes conflicting findings between papers using network graph theory.</p>
                    </div>

                    <div className="bg-slate-900/50 border-slate-800 p-8 rounded-3xl border">
                        <Shield className="w-10 h-10 text-agreement mb-6" />
                        <h3 className="text-xl font-bold mb-3">BIAS DETECTION</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">Flags funding source conflicts and methodological risk-of-bias automatically.</p>
                    </div>

                    <div className="bg-slate-900/50 border-slate-800 p-8 rounded-3xl border">
                        <Rocket className="w-10 h-10 text-agreement mb-6" />
                        <h3 className="text-xl font-bold mb-3">WHAT-IF ANALYSIS</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">Instantly see how excluding a specific study shifts the global consensus.</p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 border-t border-slate-900 text-center">
                <p className="text-slate-600 text-xs tracking-widest font-bold uppercase">
                    EvidenceSynthesis // Powered by Gemini 3.0 Pro
                </p>
            </footer>
        </main>
    );
}

function QuickDemoButton() {
    const [isSeeding, setIsSeeding] = useState(false);
    const router = useRouter();

    const handleDemo = async () => {
        setIsSeeding(true);
        try {
            const { seedDemoData } = await import("@/lib/demo-data");
            const id = await seedDemoData();
            router.push(`/dashboard?id=${id}`);
        } catch (e) {
            console.error(e);
            setIsSeeding(false);
        }
    };

    return (
        <Button
            onClick={handleDemo}
            disabled={isSeeding}
            size="lg"
            className="h-20 px-12 text-2xl font-black bg-white text-slate-950 hover:bg-slate-200 rounded-2xl shadow-[0_0_50px_-12px_rgba(255,255,255,0.5)] transition-all hover:scale-105 active:scale-95 group"
        >
            {isSeeding ? (
                <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 animate-spin" />
                    <span>LOADING DEMO...</span>
                </div>
            ) : (
                <>
                    LAUNCH INSTANT DEMO
                    <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-2 transition-transform" />
                </>
            )}
        </Button>
    );
}
