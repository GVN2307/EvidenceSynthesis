import { GoogleGenerativeAI } from "@google/generative-ai";
import { DemoPaper, DemoSynthesis } from "@/types/demo";

// Use environment variable or prompt user in real app.
// For this demo, we assume the user provides it or it's in .env.local
export async function synthesizePapersClientSide(papers: DemoPaper[], topic?: string, apiKeyOverride?: string): Promise<DemoSynthesis> {
    const apiKey = apiKeyOverride || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error("Missing Gemini API Key. Please provide it in the UI or add NEXT_PUBLIC_GEMINI_API_KEY to .env.local");
    }

    console.log("Client-side synthesis starting with API Key:", apiKey.substring(0, 8) + "...");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-1.5-pro", // Stable Pro model
        generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
    SYSTEM: You are an extreme-fidelity evidence synthesis engine.
    TASK: Analyze these ${papers.length} papers.
    TOPIC: ${topic || "General Synthesis"}

    PAPERS:
    ${papers.map((p, i) => `--- PAPER ${i + 1}: ${p.title} ---
    TEXT: ${p.fullText} 
    KEY FINDINGS: ${JSON.stringify(p.keyFindings)}
    `).join('\n')}

    OUTPUT JSON format matching this specific schema (DemoSynthesis interface):
    {
      "id": "generated-id",
      "topic": "${topic}",
      "papers": [], 
      "contradictions": [{ "id": "c1", "outcome": "string", "paperA": {...}, "paperB": {...}, "rootCause": "string", "resolution": "string", "confidenceInResolution": number }],
      "agreedFindings": [{ "claim": "string", "supportingPapers": ["id"], "confidence": number }],
      "evidenceGaps": ["string"],
      "methodologyComparison": { "studyTypes": [], "riskOfBias": [] },
      "synthesisConfidence": number,
      "keyRecommendation": "string",
      "uncertaintyFlags": ["string"]
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
        const json = JSON.parse(text);
        // Inject the paper objects back into the result for the UI
        json.papers = papers;
        return json as DemoSynthesis;
    } catch (e) {
        console.error("Failed to parse Gemini response", e);
        throw new Error("Failed to parse synthesis result.");
    }
}
