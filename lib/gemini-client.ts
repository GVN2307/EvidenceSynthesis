import { GoogleGenerativeAI } from "@google/generative-ai";
import { DemoPaper, DemoSynthesis } from "@/types/demo";

export async function synthesizePapersClientSide(
    papers: DemoPaper[],
    topic?: string,
    apiKeyOverride?: string,
    engineType: "gemini" | "webgpu" = "gemini",
    onProgress?: (progress: string) => void
): Promise<DemoSynthesis> {
    const apiKey = apiKeyOverride || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (engineType === "gemini" && !apiKey) {
        throw new Error("Missing Gemini API Key. Please provide it in the UI or add NEXT_PUBLIC_GEMINI_API_KEY to .env.local");
    }

    console.log(`Synthesis starting via ${engineType}...`);

    const prompt = `
    SYSTEM: You are an extreme-fidelity evidence synthesis engine.
    TASK: Analyze these ${papers.length} papers and output a single JSON document matching the schema below.
    TOPIC: ${topic || "General Synthesis"}

    PAPERS:
    ${papers.map((p, i) => `--- PAPER ${i + 1} (ID: ${p.id}) ---
    TITLE: ${p.title}
    TEXT: ${p.fullText}
    `).join('\n')}

    INSTRUCTIONS:
    1. Populate the "papers" array by extracting the details for EACH paper:
       - "id": must match the input ID (e.g. "${papers.map(p => p.id).join('", "')}")
       - "title": actual scientific title
       - "authors": list of authors
       - "year": year of publication (integer or null)
       - "studyType": must be exactly one of: "RCT", "cohort", "case-control", "review", "meta-analysis"
       - "sampleSize": sample size (integer, 0 if review/meta-analysis/not specified)
       - "population": description of the study population (e.g. "Healthy adults (18-30 yrs)")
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
      "topic": "${topic || "General Synthesis"}",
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

    let textResponse = "";

    if (engineType === "webgpu") {
        try {
            const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
            if (onProgress) {
                onProgress("Initializing WebGPU Engine (checking browser compatibility)...");
            }

            const engine = await CreateMLCEngine("Llama-3.2-1B-Instruct-q4f16_1-MLC", {
                initProgressCallback: (report) => {
                    if (onProgress) {
                        onProgress(`Loading Model weights: ${Math.round(report.progress * 100)}% (${report.text})`);
                    }
                }
            });

            if (onProgress) {
                onProgress("Running local WebGPU inference (synthesizing papers)...");
            }

            const response = await engine.chat.completions.create({
                messages: [
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            });

            textResponse = response.choices[0].message.content || "";
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            console.error("WebGPU Synthesis failed:", err);
            throw new Error(
                `WebGPU Engine error: ${errorMsg}\n\nPlease ensure your browser supports WebGPU and it is enabled in your settings.`
            );
        }
    } else {
        if (onProgress) {
            onProgress("Calling Gemini API...");
        }

        const genAI = new GoogleGenerativeAI(apiKey!);
        const model = genAI.getGenerativeModel({
            model: "gemini-3.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        textResponse = response.text();
    }

    try {
        let cleanStr = textResponse.trim();
        if (cleanStr.startsWith("```")) {
            cleanStr = cleanStr.replace(/^```(json)?/, "").replace(/```$/, "").trim();
        }
        // Remove trailing commas before closing braces/brackets
        cleanStr = cleanStr.replace(/,\s*([\]}])/g, "$1");
        
        const json = JSON.parse(cleanStr);
        // If the model didn't fill in the fullText of papers (we told it to keep it as ""),
        // we copy the original fullText back so the UI can reference it.
        if (json.papers && json.papers.length > 0) {
            json.papers = json.papers.map((p: { id: string }) => {
                const originalPaper = papers.find(orig => orig.id === p.id);
                return {
                    ...p,
                    fullText: originalPaper ? originalPaper.fullText : ""
                };
            });
        } else {
            // Fallback: inject original papers
            json.papers = papers;
        }
        return json as DemoSynthesis;
    } catch (e) {
        console.error("Failed to parse LLM response", e);
        console.log("Raw Response was:", textResponse);
        throw new Error("Failed to parse synthesis result. The model returned invalid JSON structure.");
    }
}

