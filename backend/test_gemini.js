require('dotenv').config();
const { GoogleGenAI } = require("@google/genai");

async function testGemini() {
    try {
        console.log("Checking API key...");
        if (!process.env.GEMINI_API_KEY) {
            console.error("No API key found in .env!");
            return;
        }
        console.log("Key found, starting request...");
        
        const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Say hello",
        });
        
        console.log("Success! Response:");
        console.log(response.text);
    } catch (error) {
        console.error("Error occurred:");
        console.error(error);
    }
}

testGemini();
