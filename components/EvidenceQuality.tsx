"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    Cell,
} from "recharts";
import { DemoSynthesis, DemoPaper } from "@/types/demo";

interface EvidenceQualityProps {
    synthesisResult: DemoSynthesis;
    papers: DemoPaper[];
}

export function EvidenceQuality({ synthesisResult, papers }: EvidenceQualityProps) {
    const qualityData = papers.map((p) => {
        const avgConfidence =
            p.keyFindings.length > 0
                ? p.keyFindings.reduce((sum, f) => sum + f.confidence, 0) / p.keyFindings.length
                : 0.7;

        return {
            name: p.id,
            score: Number(avgConfidence.toFixed(2)),
            title: p.title,
        };
    });

    const biasData = [
        { subject: "Funding", A: 0.8, fullMark: 1.0 },
        { subject: "Sample Size", A: 0.6, fullMark: 1.0 },
        { subject: "Measurement", A: 0.9, fullMark: 1.0 },
        { subject: "Reporting", A: 0.7, fullMark: 1.0 },
        { subject: "Confounding", A: 0.5, fullMark: 1.0 },
    ];

    const studyTypeCounts = papers.reduce(
        (acc, paper) => {
            const type = paper.studyType || "Unknown";
            if (!acc[type]) {
                acc[type] = { count: 0, qualitySum: 0 };
            }
            acc[type].count += 1;

            const paperQuality =
                paper.keyFindings.length > 0
                    ? paper.keyFindings.reduce((sum, f) => sum + f.confidence, 0) /
                      paper.keyFindings.length
                    : 0.7;

            acc[type].qualitySum += paperQuality;
            return acc;
        },
        {} as Record<string, { count: number; qualitySum: number }>
    );

    const studyTypesData = Object.entries(studyTypeCounts).map(([name, data]) => ({
        name: name.toUpperCase(),
        count: data.count,
        quality: data.qualitySum / data.count,
    }));

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Paper Quality Bar Chart */}
            <div className="chronis-panel rounded-[28px] p-7 space-y-6">
                <div className="space-y-1">
                    <h3 className="font-display text-xl font-medium tracking-[-0.025em] text-ink">
                        Paper quality scores
                    </h3>
                    <p className="text-[13.5px] text-ink-3">
                        Average extracted finding confidence per active paper.
                    </p>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={qualityData}>
                            <CartesianGrid
                                strokeDasharray="3 4"
                                stroke="rgba(157, 124, 244, 0.14)"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="name"
                                stroke="#9d92b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#9d92b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                domain={[0, 1]}
                            />
                            <Tooltip
                                cursor={{ fill: "rgba(124, 58, 237, 0.08)" }}
                                contentStyle={{
                                    backgroundColor: "#15121f",
                                    borderColor: "rgba(157, 124, 244, 0.35)",
                                    borderRadius: "14px",
                                    fontSize: "12px",
                                    color: "#f3f0fb",
                                }}
                                itemStyle={{ color: "#10b981" }}
                            />
                            <Bar dataKey="score" radius={[10, 10, 4, 4]}>
                                {qualityData.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.score > 0.85 ? "#10b981" : "#9d7cf4"}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Risk of Bias Radar */}
            <div className="chronis-panel rounded-[28px] p-7 space-y-6">
                <div className="space-y-1">
                    <h3 className="font-display text-xl font-medium tracking-[-0.025em] text-ink">
                        Risk of bias profile
                    </h3>
                    <p className="text-[13.5px] text-ink-3">
                        Indicative bias dimensions alongside extracted methodological flags.
                    </p>
                </div>
                <div className="h-[260px] w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="78%" data={biasData}>
                            <PolarGrid stroke="rgba(157, 124, 244, 0.22)" />
                            <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fill: "#c5bddb", fontSize: 12 }}
                            />
                            <PolarRadiusAxis
                                angle={30}
                                domain={[0, 1]}
                                tick={false}
                                axisLine={false}
                            />
                            <Radar
                                name="Bias"
                                dataKey="A"
                                stroke="#ec6b7c"
                                fill="#ec6b7c"
                                fillOpacity={0.22}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2">
                    {(
                        synthesisResult.methodologyComparison?.riskOfBias?.length
                            ? synthesisResult.methodologyComparison.riskOfBias
                            : ["Selection bias", "Performance bias", "Attrition bias"]
                    ).map((bias, i) => (
                        <span
                            key={i}
                            className="px-3 py-1.5 rounded-full bg-contradiction/10 text-contradiction text-[12px] border border-contradiction/20"
                        >
                            {bias}
                        </span>
                    ))}
                </div>
            </div>

            {/* Methodological Composition */}
            <div className="chronis-metal rounded-[28px] p-7 space-y-6 lg:col-span-2">
                <div className="space-y-1">
                    <h3 className="font-display text-xl font-medium tracking-[-0.025em] text-ink">
                        Methodological composition
                    </h3>
                    <p className="text-[13.5px] text-ink-3">
                        Distribution of study designs across the active literature set.
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {studyTypesData.map((type, i) => (
                        <div
                            key={i}
                            className="chronis-recess rounded-[20px] p-5 flex flex-col gap-3"
                        >
                            <span className="text-[12px] text-ink-3 font-mono-tabular">
                                {type.name}
                            </span>
                            <span className="font-mono-tabular text-4xl font-semibold text-ink tracking-[-0.03em]">
                                {type.count}
                            </span>
                            <div className="space-y-1.5">
                                <div className="w-full h-1.5 bg-slab-3 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-violet-2 to-agreement"
                                        style={{ width: `${type.quality * 100}%` }}
                                    />
                                </div>
                                <span className="font-mono-tabular text-[11px] text-ink-2">
                                    {(type.quality * 100).toFixed(0)}% avg quality
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
