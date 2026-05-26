const FarmerQuery = require('../models/FarmerQuery');
const axios = require('axios');
const { GoogleGenAI } = require("@google/genai");

const generateAIResponse = async (queryText, history) => {
    const systemPrompt = `You are an expert agricultural AI advisor. Provide helpful, accurate, and concise advice to farmers regarding crops, weather, diseases, and market trends.
        CRITICAL FORMATTING RULES:
        - Do not provide a huge block of text. 
        - Use clear bullet points (-) or numbered lists for all advice.
        - Limit each point to 1-2 short sentences.
        - Use line breaks to separate different ideas.
        - Keep the total response concise, practical, and highly readable.`;
    
    // Format history for models
    let ollamaMessages = [{ role: 'system', content: systemPrompt }];
    let geminiPrompt = `${systemPrompt}\n\n`;
    
    if (history && history.length > 0) {
        history.forEach(msg => {
            if (msg.question) {
                ollamaMessages.push({ role: 'user', content: msg.question });
                geminiPrompt += `User: ${msg.question}\n`;
            }
            if (msg.answer) {
                ollamaMessages.push({ role: 'assistant', content: msg.answer });
                geminiPrompt += `Advisor: ${msg.answer}\n`;
            }
        });
    }
    
    ollamaMessages.push({ role: 'user', content: queryText });
    geminiPrompt += `User: ${queryText}\nAdvisor:`;

    // Try Ollama first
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
            return res.data.message.content;
        } else {
            console.warn("Ollama is running but no models found. Falling back to Gemini.");
        }
    } catch (ollamaError) {
        console.warn("Ollama failed or not running, falling back to Gemini API.");
    }

    // Fallback to Gemini
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not set in .env");
        }
        const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash", // Reverted to valid model
            contents: geminiPrompt,
        });
        return response.text || "";
    } catch (geminiError) {
        console.error("Gemini fallback failed:", geminiError.message);
        return "Sorry, there was an issue connecting to the AI advisor. Please try again later.";
    }
};


const getQueries = async (req, res) => {
    try {
        const queries = await FarmerQuery.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, count: queries.length, data: queries });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Create new query
// @route   POST /api/queries
// @access  Private
const createQuery = async (req, res) => {
    try {
        req.body.user = req.user.id;
        req.body.status = 'in_progress';
        
        let query = await FarmerQuery.create(req.body);
        
        const aiResponse = await generateAIResponse(req.body.query_text, req.body.history);
        
        query.response = aiResponse;
        query.status = 'answered';
        await query.save();

        res.status(201).json({ success: true, data: query });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update query
// @route   PUT /api/queries/:id
// @access  Private
const updateQuery = async (req, res) => {
    try {
        const query = await FarmerQuery.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!query) {
            return res.status(404).json({ success: false, error: 'Query not found' });
        }

        res.status(200).json({ success: true, data: query });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

module.exports = {
    getQueries,
    createQuery,
    updateQuery
};
