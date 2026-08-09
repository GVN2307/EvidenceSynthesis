const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
const path = require("path");
require('dotenv').config({ path: '.env.local' });

// Define the 3 scraped papers about Sleep Deprivation & Donepezil
const testPapers = [
    {
        id: "paper-1",
        title: "Donepezil mitigates episodic memory deficits following 24 hours of sleep deprivation",
        fullText: "Abstract: We investigated whether the acetylcholinesterase inhibitor donepezil could mitigate episodic memory deficits caused by 24 hours of total sleep deprivation (TSD) in 26 healthy young volunteers. In a randomized, double-blind, placebo-controlled crossover design, participants received 5 mg of donepezil daily for 17 days. Delayed recognition tasks and memory encoding tasks were assessed during normal sleep and after TSD. Sleep deprivation significantly impaired delayed recognition and increased non-response rates. Donepezil showed no cognitive enhancement in well-rested conditions. However, in sleep-deprived conditions, donepezil significantly improved delayed recognition and decreased non-responses compared to placebo, particularly in subjects showing high baseline vulnerability to sleep loss. These results suggest donepezil acts on cholinergic transmission to preserve episodic memory encoding during acute sleep deprivation."
    },
    {
        id: "paper-2",
        title: "Donepezil fails to reverse cognitive and memory decline caused by total sleep deprivation",
        fullText: "Abstract: This double-blind, placebo-controlled study investigated if donepezil could reverse cognitive performance decrements following sleep deprivation. 30 healthy young volunteers were administered 5 mg of donepezil or a matching placebo daily for 14-17 days, followed by 24 hours of total sleep deprivation. Cognitive batteries assessing working memory, attention, executive function, and subjective alertness were administered. Although donepezil partially reversed the decline in subjective alertness, it failed to significantly reverse the decline in cognitive and memory performance caused by sleep deprivation. The study concluded that cholinergic augmentation via donepezil does not reliably reverse acute cognitive performance deficits across a broad healthy population."
    },
    {
        id: "paper-3",
        title: "36 hours of total sleep deprivation severely impairs hippocampal-prefrontal functional connectivity and declarative memory consolidation",
        fullText: "Abstract: We examined the impact of 36 hours of total sleep deprivation (TSD) on declarative memory formation and associated neural connectivity in 40 healthy adults. Subjects were randomized to either a normal sleep control group or a 36-hour total sleep deprivation group. Functional magnetic resonance imaging (fMRI) was conducted during memory encoding and retrieval tasks. Behavioral results showed a striking impairment of declarative memory consolidation in the sleep-deprived group, with recall scores decreasing by 34% compared to the control group. fMRI analysis revealed a significant reduction in hippocampal-prefrontal functional connectivity in sleep-deprived subjects during memory retrieval. These findings demonstrate that prolonged sleep loss disrupts memory consolidation by destabilizing network integration within the medial temporal lobe."
    }
];

async function runSynthesisTest() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("Error: NEXT_PUBLIC_GEMINI_API_KEY is not defined in .env.local");
        process.exit(1);
    }

    console.log("Starting synthesis test using gemini-3.5-flash...");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-3.5-flash",
        generationConfig: { responseMimeType: "application/json" }
    });

    const topic = "Donepezil & Sleep Deprivation Memory Effects";

    const prompt = `
    SYSTEM: You are an extreme-fidelity evidence synthesis engine.
    TASK: Analyze these ${testPapers.length} papers and output a single JSON document matching the schema below.
    TOPIC: ${topic}

    PAPERS:
    ${testPapers.map((p, i) => `--- PAPER ${i + 1} (ID: ${p.id}) ---
    TITLE: ${p.title}
    TEXT: ${p.fullText}
    `).join('\n')}

    INSTRUCTIONS:
    1. Populate the "papers" array by extracting the details for EACH paper:
       - "id": must match the input ID (e.g. "paper-1", "paper-2", "paper-3")
       - "title": actual scientific title
       - "authors": list of authors (extract if possible, or note unknown)
       - "year": year of publication (integer, e.g. 2009, or null)
       - "studyType": must be exactly one of: "RCT", "cohort", "case-control", "review", "meta-analysis"
       - "sampleSize": sample size (integer, e.g. 26, 30, 40)
       - "population": description of the study population (e.g. "Healthy young volunteers")
       - "keyFindings": extract 1-3 key findings. Each finding must have:
         - "claim": specific statistical or observational claim (string)
         - "outcome": the measured outcome metric
         - "effectSize": the effect size reported (must be one of: "large", "medium", "small", "null")
         - "pValue": p-value (e.g. "p<0.05", "N/A")
         - "confidence": confidence in this finding from 0 to 1
       - "methodology": brief description of the methodology
       - "limitations": list of study limitations
       - "fullText": keep as empty string ""
    2. Detect and list all "contradictions" between papers. Each contradiction must have:
       - "id": unique string (e.g. "c1", "c2")
       - "outcome": the measured outcome that is disputed (string)
       - "paperA": { "id": "paper_id", "claim": "their claim", "evidence": "supporting text quote" }
       - "paperB": { "id": "paper_id", "claim": "their claim", "evidence": "supporting text quote" }
       - "rootCause": must choose one of: "Dose-Dependent Non-Linearity", "Study Design & Population Mismatch", "Measurement Protocol Variance", "Funding/Conflict Bias"
       - "resolution": explanation resolving the contradiction
       - "confidenceInResolution": confidence in the resolution from 0 to 1
    3. Generate the "agreedFindings" list. Each finding must have:
       - "claim": the shared claim
       - "supportingPapers": list of paper IDs supporting it
       - "confidence": confidence from 0 to 1
    4. Populate the remaining fields: "evidenceGaps", "methodologyComparison" (count the study types and calculate average quality 0-1 for each type, risk of bias list), "synthesisConfidence" (0-1), "keyRecommendation", "uncertaintyFlags".

    OUTPUT JSON SCHEMA (Output ONLY valid JSON, do not include markdown wrap, just the raw JSON text):
    {
      "id": "generated-id",
      "topic": "${topic}",
      "papers": [],
      "contradictions": [],
      "agreedFindings": [],
      "evidenceGaps": [],
      "methodologyComparison": {
         "studyTypes": [],
         "riskOfBias": []
      },
      "synthesisConfidence": 0.88,
      "keyRecommendation": "summary recommendation...",
      "uncertaintyFlags": []
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();

        console.log("\n--- API RESPONSE ---");
        console.log(textResponse);
        console.log("--------------------\n");

        // Parse and validate
        const json = JSON.parse(textResponse);
        console.log("Synthesis JSON Parsed Successfully!");
        console.log(`Topic: ${json.topic}`);
        console.log(`Total Papers Parsed: ${json.papers.length}`);
        console.log(`Contradictions Found: ${json.contradictions.length}`);
        console.log(`Agreed Findings Found: ${json.agreedFindings.length}`);
        console.log(`Synthesis Confidence: ${json.synthesisConfidence}`);
        console.log(`Key Recommendation: ${json.keyRecommendation}`);

        // Write output for review
        const outputPath = path.join(__dirname, "..", "synthesis_test_result.json");
        fs.writeFileSync(outputPath, JSON.stringify(json, null, 2), "utf8");
        console.log(`\nTest results written to: ${outputPath}`);

    } catch (error) {
        console.error("Test failed:", error);
    }
}

runSynthesisTest();
