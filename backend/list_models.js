const axios = require('axios');
require('dotenv').config();

async function listModels() {
    try {
        const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const models = response.data.models;
        models.forEach(m => console.log(m.name));
    } catch (err) {
        console.error("Error listing models:", err.response ? err.response.data : err.message);
    }
}
listModels();
