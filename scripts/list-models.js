const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

async function listModels() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    console.log("Using API Key:", apiKey ? "FOUND" : "MISSING");

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        // There isn't a direct listModels on the client instance usually, 
        // we have to use the model manager if available or just try a standard one.
        // Actually, the SDK doesn't expose listModels easily in the high-level class.
        // We can try to hit the REST API directly to list models.

        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("API Error:", data.error);
        } else {
            console.log("Available Models:");
            data.models.forEach(m => {
                if (m.name.includes("gemini")) {
                    console.log(`- ${m.name} (${m.supportedGenerationMethods.join(', ')})`);
                }
            });
        }
    } catch (e) {
        console.error("Fetch failed:", e.message);
    }
}

listModels();
