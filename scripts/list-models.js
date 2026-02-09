const fs = require('fs');
const path = require('path');

async function listModels() {
    // 1. Read API Key from .env.local
    let apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        try {
            const envPath = path.join(__dirname, '..', '.env.local');
            const envContent = fs.readFileSync(envPath, 'utf-8');
            const match = envContent.match(/GEMINI_API_KEY=(.+)/);
            if (match) {
                apiKey = match[1].trim();
            }
        } catch (e) {
            console.error("Could not read .env.local");
        }
    }

    if (!apiKey) {
        console.error("No API Key found.");
        return;
    }

    // 2. Fetch Models
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    console.log(`Fetching models from ${url}...`);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log("\n--- AVAILABLE MODELS ---");
        if (data.models) {
            data.models.forEach(m => {
                // Filter for generateContent support
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                    console.log(`${m.name.replace('models/', '')}`);
                }
            });
        } else {
            console.log("No models found or error:", JSON.stringify(data, null, 2));
        }
        console.log("\n------------------------");
    } catch (e) {
        console.error("Error fetching models:", e);
    }
}

listModels();
