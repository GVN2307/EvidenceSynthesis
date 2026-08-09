const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

async function testConnection() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API KEY found in .env.local");
        return;
    }

    console.log("Testing Gemini Connection with key:", apiKey.substring(0, 10) + "...");

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

        const prompt = "Hello, assume you are a research assistant. Verify you are active.";
        console.log("Sending prompt:", prompt);

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("SUCCESS! Response:", text);
    } catch (error) {
        console.error("FAILURE:", error.message);
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Body:", await error.response.text());
        }
    }
}

testConnection();
