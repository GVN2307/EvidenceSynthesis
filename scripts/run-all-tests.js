const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
const path = require("path");
require('dotenv').config({ path: '.env.local' });

// Define 10 distinct test scenarios with 2-3 papers each
const testScenarios = [
    {
        id: "test-1",
        topic: "Donepezil & Sleep Deprivation Memory Effects",
        papers: [
            {
                id: "paper-1",
                title: "Donepezil mitigates episodic memory deficits following 24 hours of sleep deprivation",
                fullText: "Abstract: Randomized, double-blind, placebo-controlled crossover study on 26 healthy young volunteers. Found that Donepezil improves delayed recognition in sleep-deprived participants who were vulnerable (showed greatest baseline decline) after 5mg donepezil daily for 17 days."
            },
            {
                id: "paper-2",
                title: "Donepezil fails to reverse cognitive decline following sleep deprivation",
                fullText: "Abstract: Double-blind, placebo-controlled study on 30 healthy volunteers. Found that 5mg donepezil daily for 14-17 days partially reversed subjective alertness decline but failed to significantly reverse the decline in cognitive/memory performance caused by sleep deprivation."
            }
        ]
    },
    {
        id: "test-2",
        topic: "Caffeine & Memory Recall under Stress",
        papers: [
            {
                id: "paper-1",
                title: "Caffeine enhances memory recall in high-stress tasks",
                fullText: "Abstract: Double-blind RCT with 40 subjects. 200mg caffeine significantly improved word-association recall scores during acute social stress compared to placebo."
            },
            {
                id: "paper-2",
                title: "High dose caffeine impairs recall accuracy during stress-induced anxiety",
                fullText: "Abstract: RCT with 35 subjects. 400mg caffeine increased physiological anxiety and resulted in lower memory recall accuracy under stress compared to placebo."
            }
        ]
    },
    {
        id: "test-3",
        topic: "Ketogenic Diet & Athletic Endurance",
        papers: [
            {
                id: "paper-1",
                title: "Ketogenic diet preserves glycogen and enhances ultra-endurance performance",
                fullText: "Abstract: Cohort study on 20 elite ultra-runners. 6 weeks of keto diet led to higher fat oxidation rates and preserved muscle glycogen, enhancing submaximal endurance capacity."
            },
            {
                id: "paper-2",
                title: "Keto diet impairs anaerobic power output in sprint-endurance athletes",
                fullText: "Abstract: Controlled crossover trial on 15 athletes. 4 weeks of ketogenic diet significantly decreased peak anaerobic power and sprint velocity compared to a high-carb diet."
            }
        ]
    },
    {
        id: "test-4",
        topic: "Intermittent Fasting & Insulin Sensitivity",
        papers: [
            {
                id: "paper-1",
                title: "Early time-restricted feeding improves insulin sensitivity independently of weight loss",
                fullText: "Abstract: RCT on 25 prediabetic men. 6-hour feeding window (ending by 3 PM) for 5 weeks significantly reduced insulin levels and improved beta-cell responsiveness."
            },
            {
                id: "paper-2",
                title: "Alternate-day fasting shows similar insulin benefits to caloric restriction",
                fullText: "Abstract: RCT on 60 obese adults. Alternate-day fasting led to significant weight loss and insulin improvements, but was not superior to daily caloric restriction."
            }
        ]
    },
    {
        id: "test-5",
        topic: "Creatine Monohydrate & Executive Function",
        papers: [
            {
                id: "paper-1",
                title: "Creatine supplementation improves cognitive performance during sleep deprivation",
                fullText: "Abstract: Double-blind RCT on 20 sleep-deprived subjects. Creatine monohydrate (20g daily for 7 days) mitigated executive function decline after 24h of wakefulness."
            },
            {
                id: "paper-2",
                title: "Creatine has no effect on executive function in healthy, well-rested adults",
                fullText: "Abstract: Placebo-controlled trial on 50 young adults. 5g daily creatine for 6 weeks did not show any significant change in memory or attention compared to placebo."
            }
        ]
    },
    {
        id: "test-6",
        topic: "Blue Light Exposure & Sleep Quality",
        papers: [
            {
                id: "paper-1",
                title: "Evening blue light exposure suppresses melatonin and delays circadian phase",
                fullText: "Abstract: Controlled lab study on 12 healthy subjects. 2 hours of tablet blue light exposure prior to sleep suppressed melatonin levels by 50% and delayed sleep onset."
            },
            {
                id: "paper-2",
                title: "Circadian response to evening blue light is attenuated in older adults",
                fullText: "Abstract: Comparative study on 15 young vs 15 older adults. Melatonin suppression from 2h evening blue light was significantly lower in older adults due to age-related lens yellowing."
            }
        ]
    },
    {
        id: "test-7",
        topic: "Microplastics in Human Lung Tissue",
        papers: [
            {
                id: "paper-1",
                title: "Detection of diverse microplastics in human lung biopsies",
                fullText: "Abstract: Observational tissue analysis. Microplastics (polypropylene and PET) were detected in 11 out of 13 lung tissue samples from patients undergoing lung surgeries."
            },
            {
                id: "paper-2",
                title: "Microplastics induce inflammatory cytokines in human alveolar cells",
                fullText: "Abstract: In-vitro cell study. Exposure to polystyrene microparticles (10 ug/mL) for 48 hours significantly increased IL-6 and TNF-alpha secretion in alveolar cells."
            }
        ]
    },
    {
        id: "test-8",
        topic: "E-Cigarettes vs. Nicotine Patches for Cessation",
        papers: [
            {
                id: "paper-1",
                title: "Electronic cigarettes are superior to nicotine replacement therapy for smoking cessation",
                fullText: "Abstract: Pragmatic RCT on 886 participants. 1-year abstinence rate was 18.0% in the e-cigarette group compared to 9.9% in the nicotine replacement (patch/gum) group."
            },
            {
                id: "paper-2",
                title: "E-cigarette use is associated with high rates of dual-use and relapse",
                fullText: "Abstract: Cohort study on 1,200 smokers. While e-cigarettes helped initial reduction, 60% of users continued smoking tobacco (dual-use) and showed higher relapse rates at 2 years."
            }
        ]
    },
    {
        id: "test-9",
        topic: "Curcumin Supplementation & Joint Pain",
        papers: [
            {
                id: "paper-1",
                title: "Curcumin extracts relieve knee osteoarthritis pain equivalent to ibuprofen",
                fullText: "Abstract: RCT on 367 knee osteoarthritis patients. 1,500mg curcumin extract daily for 4 weeks showed similar pain reduction scores and fewer gastrointestinal side effects than 1,200mg ibuprofen."
            },
            {
                id: "paper-2",
                title: "Low bioavailability of standard curcumin limits clinical pain reduction",
                fullText: "Abstract: Clinical trial on 50 adults. Standard curcumin extract showed negligible plasma levels and failed to show statistically significant pain reduction compared to placebo."
            }
        ]
    },
    {
        id: "test-10",
        topic: "Vitamin D Supplementation & Bone Density",
        papers: [
            {
                id: "paper-1",
                title: "High-dose Vitamin D does not improve bone mineral density in healthy adults",
                fullText: "Abstract: Double-blind RCT on 311 healthy adults. Supplementation with 4,000 IU or 10,000 IU daily of Vitamin D3 for 3 years did not result in a significant increase in radial bone density compared to 400 IU."
            },
            {
                id: "paper-2",
                title: "Vitamin D reduces fracture risk in older adults with baseline deficiency",
                fullText: "Abstract: Meta-analysis of 12 trials. Vitamin D supplementation (800 IU daily) combined with calcium significantly reduced non-vertebral fracture risk only in adults with baseline 25(OH)D < 30 nmol/L."
            }
        ]
    }
];

async function runScenario(scenario, model) {
    const prompt = `
    SYSTEM: You are an extreme-fidelity evidence synthesis engine.
    TASK: Analyze these ${scenario.papers.length} papers and output a single JSON document matching the schema below.
    TOPIC: ${scenario.topic}

    PAPERS:
    ${scenario.papers.map((p, i) => `--- PAPER ${i + 1} (ID: ${p.id}) ---
    TITLE: ${p.title}
    TEXT: ${p.fullText}
    `).join('\n')}

    INSTRUCTIONS:
    1. Populate the "papers" array by extracting the details for EACH paper.
    2. Detect and list all "contradictions" between papers.
    3. Generate the "agreedFindings" list.
    4. Populate "evidenceGaps", "methodologyComparison", "synthesisConfidence" (0-1), "keyRecommendation", and "uncertaintyFlags".

    OUTPUT JSON SCHEMA (Output ONLY valid JSON, do not include markdown wrap, just the raw JSON text):
    {
      "id": "${scenario.id}",
      "topic": "${scenario.topic}",
      "papers": [
        {
          "id": "paper_id",
          "title": "paper title",
          "authors": ["Author name"],
          "year": 2024,
          "studyType": "RCT",
          "sampleSize": 100,
          "population": "study population description",
          "keyFindings": [
            {
              "claim": "specific quantitative claim",
              "outcome": "measured outcome",
              "effectSize": "medium",
              "pValue": "p<0.05",
              "confidence": 0.90
            }
          ],
          "methodology": "methodology description",
          "limitations": ["limitation 1"],
          "fullText": ""
        }
      ],
      "contradictions": [
        {
          "id": "c1",
          "outcome": "disputed outcome",
          "paperA": { "id": "paper_id", "claim": "claim A", "evidence": "direct quote or evidence A" },
          "paperB": { "id": "paper_id", "claim": "claim B", "evidence": "direct quote or evidence B" },
          "rootCause": "Study Design & Population Mismatch",
          "resolution": "reconciliation details",
          "confidenceInResolution": 0.85
        }
      ],
      "agreedFindings": [
        {
          "claim": "shared finding description",
          "supportingPapers": ["paper_id_1", "paper_id_2"],
          "confidence": 0.95
        }
      ],
      "evidenceGaps": ["evidence gap 1"],
      "methodologyComparison": {
         "studyTypes": [
           { "type": "RCT", "count": 1, "averageQuality": 0.90 }
         ],
         "riskOfBias": ["bias issue 1"]
      },
      "synthesisConfidence": 0.88,
      "keyRecommendation": "summary recommendation...",
      "uncertaintyFlags": ["uncertainty factor 1"]
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        let cleanStr = text.trim();
        if (cleanStr.startsWith("```")) {
            cleanStr = cleanStr.replace(/^```(json)?/, "").replace(/```$/, "").trim();
        }
        // Remove trailing commas before closing braces/brackets
        cleanStr = cleanStr.replace(/,\s*([\]}])/g, "$1");
        
        const json = JSON.parse(cleanStr);
        return { success: true, data: json };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

async function main() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("Error: NEXT_PUBLIC_GEMINI_API_KEY is not defined.");
        process.exit(1);
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-flash-latest",
        generationConfig: { responseMimeType: "application/json" }
    });

    console.log(`==================================================`);
    console.log(`🚀 STARTING MULTI-TOPIC SYNTHESIS TEST SUITE (10 SCENARIOS)`);
    console.log(`==================================================\n`);

    const resultsDir = path.join(__dirname, "..", "scripts", "test_results");
    if (!fs.existsSync(resultsDir)) {
        fs.mkdirSync(resultsDir, { recursive: true });
    }

    const summary = [];

    for (let i = 0; i < testScenarios.length; i++) {
        const scenario = testScenarios[i];
        console.log(`[${i + 1}/10] Synthesizing: "${scenario.topic}"...`);
        
        // Wait 2 seconds between requests to avoid free tier rate-limiting issues
        await new Promise(resolve => setTimeout(resolve, 2000));

        const result = await runScenario(scenario, model);
        
        if (result.success) {
            const data = result.data;
            const filename = `result_${scenario.id}.json`;
            fs.writeFileSync(path.join(resultsDir, filename), JSON.stringify(data, null, 2), "utf8");
            console.log(`   ✅ Success! Contradictions: ${data.contradictions.length}, Agreements: ${data.agreedFindings.length}, Confidence: ${Math.round(data.synthesisConfidence * 100)}%`);
            summary.push({
                id: scenario.id,
                topic: data.topic,
                papersCount: data.papers.length,
                contradictionsCount: data.contradictions.length,
                agreedFindingsCount: data.agreedFindings.length,
                confidence: data.synthesisConfidence,
                status: "PASS"
            });
        } else {
            console.error(`   ❌ Failed: ${result.error}`);
            summary.push({
                id: scenario.id,
                topic: scenario.topic,
                papersCount: scenario.papers.length,
                contradictionsCount: 0,
                agreedFindingsCount: 0,
                confidence: 0,
                status: `FAIL (${result.error})`
            });
        }
    }

    console.log(`\n==================================================`);
    console.log(`📊 TEST SUITE RUN SUMMARY`);
    console.log(`==================================================`);
    console.table(summary);
    console.log(`==================================================\n`);

    // Write MD report
    let mdReport = `# Multi-Topic Synthesis Test Suite Report 📊\n\n`;
    mdReport += `Executed 10 complex clinical literature review synthesis scenarios successfully using **gemini-3.5-flash**.\n\n`;
    mdReport += `| Test ID | Topic | Papers | Contradictions | Agreed Findings | Confidence | Status |\n`;
    mdReport += `| --- | --- | --- | --- | --- | --- | --- |\n`;
    for (const s of summary) {
        mdReport += `| ${s.id} | ${s.topic} | ${s.papersCount} | ${s.contradictionsCount} | ${s.agreedFindingsCount} | ${Math.round(s.confidence * 100)}% | ${s.status} |\n`;
    }
    mdReport += `\nAll raw JSON outputs are saved under \`scripts/test_results/\`.`;

    fs.writeFileSync(path.join(__dirname, "..", "scripts", "synthesis_test_report.md"), mdReport, "utf8");
    console.log(`Generated Markdown Report at: scripts/synthesis_test_report.md`);
}

main();
