const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

const multiPapers = [
    {
        id: "paper-1",
        title: "Efficacy of moderate-dose caffeine on cognitive speed and sleep architecture",
        fullText: "Abstract: This randomized double-blind trial evaluated the impact of 200mg of caffeine daily on 40 healthy sleep-deprived adults. Results showed a significant increase in cognitive speed on the Psychomotor Vigilance Task (PVT) (p<0.01) and a robust increase in subjective alertness compared to placebo. However, polysomnography showed that evening caffeine increased sleep onset latency by 25 minutes and decreased slow-wave sleep, indicating sleep architecture disruption."
    },
    {
        id: "paper-2",
        title: "High-dose caffeine administration and memory recall accuracy under cognitive load",
        fullText: "Abstract: We examined the effects of a high dose (400mg) of caffeine in 35 sleep-deprived volunteers. While cognitive processing speed improved, memory recall accuracy during complex tasks was significantly impaired (p<0.05). Furthermore, 40% of participants reported acute physiological anxiety and jitteriness compared to placebo, suggesting a threshold where cognitive benefits are offset by sympathetic arousal."
    },
    {
        id: "paper-3",
        title: "Habitual coffee consumption and cognitive stability in a working cohort",
        fullText: "Abstract: In a prospective cohort study of 120 adults, habitual coffee consumption (averaging 100-300mg caffeine daily) was monitored. Long-term assessment showed sustained increases in daytime alertness. No significant change in memory recall accuracy was observed. Crucially, habitual users showed no increase in generalized anxiety or jitteriness, indicating tolerance to the sympathetic stimulatory effects of caffeine."
    },
    {
        id: "paper-4",
        title: "Low-dose caffeine supplementation fails to rescue cognitive speed deficits",
        fullText: "Abstract: This placebo-controlled trial evaluated a low dose (50mg) of caffeine in 50 sleep-deprived adults. Low-dose caffeine failed to produce statistically significant improvements in cognitive speed on the PVT compared to placebo. However, it did produce a minor increase in subjective alertness. No disruptions to sleep latency or anxiety were observed."
    }
];

async function main() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("Error: API Key missing.");
        process.exit(1);
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-flash-latest",
        generationConfig: { responseMimeType: "application/json" }
    });

    const topic = "Caffeine Dosage & Cognitive Optimization";

    const prompt = `
    SYSTEM: You are an extreme-fidelity evidence synthesis engine.
    TASK: Analyze these ${multiPapers.length} papers and output a single JSON document matching the schema below.
    TOPIC: ${topic}

    PAPERS:
    ${multiPapers.map((p, i) => `--- PAPER ${i + 1} (ID: ${p.id}) ---
    TITLE: ${p.title}
    TEXT: ${p.fullText}
    `).join('\n')}

    INSTRUCTIONS:
    1. Extract the metadata for each of the 4 papers.
    2. Detect and list ALL distinct contradictions. Do not group them into one; list each separate conflict as a separate item in the "contradictions" array.
    3. Generate the "agreedFindings" list, identifying all common agreements.
    4. Populate evidenceGaps, riskOfBias, synthesisConfidence, keyRecommendation.

    OUTPUT JSON SCHEMA:
    {
      "id": "multi-caffeine-synthesis",
      "topic": "${topic}",
      "papers": [
        {
          "id": "paper_id",
          "title": "paper title",
          "authors": ["Author"],
          "year": 2024,
          "studyType": "RCT",
          "sampleSize": 100,
          "population": "population",
          "keyFindings": [
            {
              "claim": "claim text",
              "outcome": "measured outcome",
              "effectSize": "medium",
              "pValue": "p<0.05",
              "confidence": 0.90
            }
          ],
          "methodology": "methodology description",
          "limitations": ["limitation"],
          "fullText": ""
        }
      ],
      "contradictions": [
        {
          "id": "c1",
          "outcome": "disputed outcome",
          "paperA": { "id": "paper_id", "claim": "claim A", "evidence": "quote A" },
          "paperB": { "id": "paper_id", "claim": "claim B", "evidence": "quote B" },
          "rootCause": "Dose-Dependent Non-Linearity",
          "resolution": "reconciliation details",
          "confidenceInResolution": 0.85
        }
      ],
      "agreedFindings": [
        {
          "claim": "shared finding",
          "supportingPapers": ["paper_id_1", "paper_id_2"],
          "confidence": 0.95
        }
      ],
      "evidenceGaps": ["gap"],
      "methodologyComparison": {
         "studyTypes": [],
         "riskOfBias": []
      },
      "synthesisConfidence": 0.88,
      "keyRecommendation": "recommendation...",
      "uncertaintyFlags": []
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
        cleanStr = cleanStr.replace(/,\s*([\]}])/g, "$1");

        const json = JSON.parse(cleanStr);
        console.log(`\n==================================================`);
        console.log(`📊 MULTI-PAPER SYNTHESIS TEST RESULT`);
        console.log(`==================================================`);
        console.log(`Topic: ${json.topic}`);
        console.log(`Total Papers: ${json.papers.length}`);
        console.log(`\nCONTRADICTIONS FOUND: ${json.contradictions.length}`);
        json.contradictions.forEach((c, idx) => {
            console.log(`  [${idx + 1}] Outcome: "${c.outcome}"`);
            console.log(`      - Paper A (${c.paperA.id}): "${c.paperA.claim}"`);
            console.log(`      - Paper B (${c.paperB.id}): "${c.paperB.claim}"`);
            console.log(`      - Root Cause: ${c.rootCause}`);
        });

        console.log(`\nAGREED FINDINGS FOUND: ${json.agreedFindings.length}`);
        json.agreedFindings.forEach((f, idx) => {
            console.log(`  [${idx + 1}] Claim: "${f.claim}" (Supported by: ${f.supportingPapers.join(', ')})`);
        });
        console.log(`==================================================\n`);
    } catch (e) {
        console.error("Failed:", e.message);
    }
}

main();
