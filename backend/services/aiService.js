const { GoogleGenAI } = require("@google/genai");
const axios = require('axios');

exports.enrichDiagnosis = async (diseaseName) => {
    const prompt = `As an expert agricultural scientist, provide a brief treatment and prevention plan for the plant disease: "${diseaseName}". 
        Return the result in JSON format with two keys: "treatment" and "prevention".
        CRITICAL RULES:
        - "treatment" must be EXACTLY 3 short, distinct sentences.
        - "prevention" must be EXACTLY 3  short, distinct sentences.
        - Each sentence must end with a period.
        Keep it highly practical and easy to read for a farmer.`;
         
    let ollamaMessages = [{ role: 'system', content: prompt }];
    ollamaMessages.push({ role: 'user', content: diseaseName });

    try {
        const tagsRes = await axios.get('http://127.0.0.1:11434/api/tags');
        const models = tagsRes.data.models;
        if (models && models.length > 0) {
            const modelName = models[0].name;
            const res = await axios.post('http://127.0.0.1:11434/api/chat', {
                model: modelName,
                messages: ollamaMessages,
                stream: false
            });
            console.log("ollama response", res);
            const content = res.data.message.content;
            
            // Basic JSON extraction from markdown if necessary
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            return {
                treatment: content,
                prevention: "N/A"
            };
        } else {
            console.warn("Ollama is running but no models found. Falling back to Gemini.");
        }
    } catch (ollamaError) {
        console.warn("Ollama failed or not running, falling back to Gemini API.");
    }
    
    try {
        if (!process.env.GEMINI_API_KEY) {
            return {
                treatment: "Please configure GEMINI_API_KEY for detailed treatment.",
                prevention: "Please configure GEMINI_API_KEY for detailed prevention."
            };
        }

        const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const text = response.text || "";

        // Basic JSON extraction from markdown if necessary
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        return {
            treatment: "Standard anti-fungal or anti-bacterial treatment recommended.",
            prevention: "Crop rotation and soil sanitation recommended."
        };
    } catch (error) {
        console.error("AI Enrichment Error:", error);
        return {
            treatment: "Consult a local agricultural expert.",
            prevention: "Monitor crop health closely."
        };
    }
};

exports.enrichRecommendation = async (recommendedCrop, params) => {
    const prompt = `The recommended crop for the given soil conditions (N:${params.nitrogen}, P:${params.phosphorus}, K:${params.potassium}, Temp:${params.temperature}, Humidity:${params.humidity}) is "${recommendedCrop}".
        Provide 2-3 specific tips for the farmer to maximize yield for this crop under these conditions.
        Keep it under 100 words.`;

    let ollamaMessages = [{ role: 'system', content: prompt }];
    ollamaMessages.push({ role: 'user', content: recommendedCrop });

    try {
        const tagsRes = await axios.get('http://127.0.0.1:11434/api/tags');
        const models = tagsRes.data.models;
        if (models && models.length > 0) {
            const modelName = models[0].name;
            const res = await axios.post('http://127.0.0.1:11434/api/chat', {
                model: modelName,
                messages: ollamaMessages,
                stream: false
            });
            return { advice: res.data.message.content };
        } else {
            console.warn("Ollama is running but no models found. Falling back to Gemini.");
        }
    } catch (ollamaError) {
        console.warn("Ollama failed or not running for recommendation, falling back to Gemini API.");
    }

    try {
        if (!process.env.GEMINI_API_KEY) {
            return { advice: "Follow standard cultivation practices for this crop." };
        }

        const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        
        return { advice: response.text || "" };
    } catch (error) {
        console.error("AI Recommendation Error:", error);
        return { advice: "Standard cultivation practices recommended." };
    }
};
