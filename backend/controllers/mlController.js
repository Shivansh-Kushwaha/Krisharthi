const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000';

const { enrichDiagnosis, enrichRecommendation } = require('../services/aiService');

exports.diagnoseCrop = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Please upload an image file.' });
        }

        const formData = new FormData();
        formData.append('image', req.file.buffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });

        const response = await axios.post(`${FASTAPI_URL}/api/ml/diagnose`, formData, {
            headers: {
                ...formData.getHeaders(),
            },
        });

        if (response.data.success) {
            const diseaseName = response.data.data.diseaseName;
            const aiInsights = await enrichDiagnosis(diseaseName);
            
            // Merge ML results with AI insights
            response.data.data = {
                ...response.data.data,
                ...aiInsights
            };
        }
        console.log("response", response.data);
        res.status(200).json(response.data);
    } catch (error) {
        console.error("Error communicating with ML backend:", error.message);
        res.status(500).json({ success: false, error: 'ML backend is unavailable.' });
    }
};

exports.recommendCrop = async (req, res) => {
    try {
        const response = await axios.post(`${FASTAPI_URL}/api/ml/recommend-crop`, req.body);
        
        if (response.data.success) {
            const recommendedCrop = response.data.data.recommendedCrop;
            const aiAdvice = await enrichRecommendation(recommendedCrop, req.body);
            
            response.data.data.advice = aiAdvice.advice;
        }

        res.status(200).json(response.data);
    } catch (error) {
        console.error("Error communicating with ML backend:", error.message);
        res.status(500).json({ success: false, error: 'ML backend is unavailable.' });
    }
};

exports.askAdvisor = async (req, res) => {
    try {
        const response = await axios.post(`${FASTAPI_URL}/api/ml/advisor`, req.body);
        res.status(200).json(response.data);
    } catch (error) {
        console.error("Error communicating with ML backend:", error.message);
        res.status(500).json({ success: false, error: 'ML backend is unavailable.' });
    }
};
