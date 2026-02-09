import { DemoPaper } from "@/types/demo";

export const CAFFEINE_PAPERS: DemoPaper[] = [
    {
        id: "p1",
        title: "Acute Caffeine Administration Improves Memory Consolidation in Humans",
        authors: ["Borota, D.", "Murray, E.", "Keceli, G."],
        year: 2014,
        studyType: "RCT",
        sampleSize: 160,
        population: "Healthy adults (18-30 yrs)",
        keyFindings: [
            {
                claim: "Caffeine enhances consolidation of long-term memories in humans.",
                outcome: "Pattern separation task performance",
                effectSize: "Medium (d=0.45)",
                pValue: "p<0.05",
                confidence: 0.9
            }
        ],
        methodology: "Double-blind, placebo-controlled trial. 200mg caffeine administered POST-study session.",
        limitations: ["Only tested single dose (200mg)", "Specific to pattern separation"],
        fullText: "This study examined the effect of post-study caffeine administration on memory consolidation. 160 participants were randomized to receive 200mg caffeine or placebo immediately after a picture study task. 24 hours later, they were tested on recognition. The caffeine group significantly outperformed the placebo group in identifying 'lure' images, indicating enhanced pattern separation (p<0.05). This suggests caffeine specifically strengthens memory consolidation processes."
    },
    {
        id: "p2",
        title: "Long-term Caffeine Consumption and Cognitive Decline: A Cohort Study",
        authors: ["Arab, L.", "Biggs, M.L.", "O'Meara, E.S."],
        year: 2011,
        studyType: "cohort",
        sampleSize: 4809,
        population: "Older adults (>65 yrs)",
        keyFindings: [
            {
                claim: "No association between caffeine intake and cognitive decline rates.",
                outcome: "Modified Mini-Mental State Exam (3MS) scores",
                effectSize: "Null",
                pValue: "p=0.42",
                confidence: 0.85
            }
        ],
        methodology: "Prospective cohort study with 7 years of follow-up. Caffeine intake measured by self-report frequency questionnaire.",
        limitations: ["Self-reported intake", "Potential confounding by lifestyle factors"],
        fullText: "In this large prospective cohort of 4,809 older adults, we tracked cognitive function annually using the 3MS instrument. After adjusting for age, sex, and education, we found no statistically significant difference in the rate of cognitive decline between high caffeine consumers (>300mg/day) and low consumers (<50mg/day) over 7 years. The aggregated results suggest that habitual caffeine consumption does not offer protective benefits against age-related cognitive decline."
    },
    {
        id: "p3",
        title: "Dose-Response Effects of Caffeine on Cognitive Performance: A Systematic Review",
        authors: ["Lieberman, H.R.", "Wurtman, R.J."],
        year: 2020,
        studyType: "review",
        sampleSize: 0,
        population: "General population",
        keyFindings: [
            {
                claim: "Low to moderate doses improve attention; high doses impair it.",
                outcome: "Vigilance and reaction time",
                effectSize: "Variable",
                pValue: "N/A",
                confidence: 0.95
            }
        ],
        methodology: "Systematic review of 45 RCTs covering doses from 40mg to 600mg.",
        limitations: ["Heterogenity of study protocols"],
        fullText: "Reviewing 45 randomized controlled trials, we observe an inverted U-shaped curve. Doses between 40mg and 300mg consistently improve vigilance, reaction time, and alertness. However, doses exceeding 400mg are frequently associated with increased anxiety and jitteriness, which can degrade performance on complex cognitive tasks. The conflicting literature often results from failing to account for this non-linear dose-response relationship."
    }
];

export const DEMO_SYNTHESIS = {
    id: "demo-syn-1",
    topic: "Caffeine's effect on memory and cognitive performance",
    papers: CAFFEINE_PAPERS,
    contradictions: [
        {
            id: "c1",
            outcome: "Memory Performance",
            paperA: { id: "p1", claim: "Caffeine improves memory consolidation (d=0.45)", evidence: "Borota et al. (2014) RCT showing p<0.05 benefit in pattern separation." },
            paperB: { id: "p2", claim: "Caffeine has no effect on cognitive decline", evidence: "Arab et al. (2011) Cohort study (N=4809) finding null result (p=0.42)." },
            rootCause: "Study Design & Population Mismatch",
            resolution: "Caffeine likely strengthens specific short-term consolidation processes (Borota) but these effects do not translate to long-term protection against age-related decline (Arab).",
            confidenceInResolution: 0.85
        },
        {
            id: "c2",
            outcome: "Attention & Reaction Time",
            paperA: { id: "p3", claim: "Low-moderate doses improve attention", evidence: "Lieberman (2020) Review." },
            paperB: { id: "p3", claim: "High doses impair performance", evidence: "Lieberman (2020) Review." },
            rootCause: "Dose-Dependent Non-Linearity",
            resolution: "The effect is non-linear (inverted U-shape). Benefits peak at 200-300mg; toxicity/anxiety outweighs benefits >400mg.",
            confidenceInResolution: 0.95
        }
    ],
    agreedFindings: [
        {
            claim: "Caffeine acts as a central nervous system stimulant.",
            supportingPapers: ["p1", "p3"],
            confidence: 0.99
        },
        {
            claim: "Moderate consumption (<300mg) is generally safe for healthy adults.",
            supportingPapers: ["p2", "p3"],
            confidence: 0.90
        }
    ],
    evidenceGaps: ["Long-term RCTs > 6 months", "Effects on neurodegenerative disease markers"],
    methodologyComparison: {
        studyTypes: [
            { type: "RCT", count: 1, avgQuality: 0.9 },
            { type: "Cohort", count: 1, avgQuality: 0.8 },
            { type: "Review", count: 1, avgQuality: 0.7 }
        ],
        riskOfBias: ["Self-reported intake in cohort studies", "Single-dose limitations in RCT"]
    },
    synthesisConfidence: 0.88,
    keyRecommendation: "Low-to-moderate caffeine (approx. 200mg) is an effective tool for acute cognitive enhancement and memory consolidation, but should not be relied upon for long-term neuroprotection.",
    uncertaintyFlags: ["Genetic variability in metabolism (CYP1A2) not accounted for"]
};
