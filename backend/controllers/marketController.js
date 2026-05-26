const axios = require('axios');

exports.getPrices = async (req, res) => {
    try {
        const { state, district, commodity, limit = 50 } = req.query;
        const apiKey = process.env.DATA_GOV_API_KEY;

        if (!apiKey) {
            console.log("No DATA_GOV_API_KEY, returning fallback");
            return res.status(200).json({ success: true, fallback: true });
        }

        const filters = [];
        if (state) filters.push(`filters[state.keyword]=${encodeURIComponent(state)}`);
        if (district) filters.push(`filters[district]=${encodeURIComponent(district)}`);
        if (commodity) filters.push(`filters[commodity]=${encodeURIComponent(commodity)}`);

        const filterString = filters.length > 0 ? `&${filters.join('&')}` : '';
        const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=${limit}${filterString}`;

        const apiRes = await axios.get(url);
        
        if (apiRes.data && apiRes.data.records) {
            return res.status(200).json({ 
                success: true, 
                data: {
                    records: apiRes.data.records,
                    total: apiRes.data.total
                } 
            });
        }
        
        return res.status(200).json({ success: true, fallback: true });
    } catch (error) {
        console.error("Market API error:", error.response?.data || error.message);
        return res.status(200).json({ success: true, fallback: true });
    }
};

exports.getStates = async (req, res) => {
    try {
        // We could fetch distinct states from data.gov.in, but for simplicity returning a static list 
        // if we don't have a specific API key or if we want to save requests.
        const states = [
            "Andhra Pradesh", "Assam", "Bihar", "Gujarat", "Haryana",
            "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
            "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal",
        ];
        res.status(200).json({ success: true, data: { states } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getPredictions = async (req, res) => {
    try {
        // Placeholder for ML predictions integration
        res.status(200).json({ success: true, data: [] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getHistorical = async (req, res) => {
    try {
        // Placeholder for historical market data from DB or external API
        res.status(200).json({ success: true, data: [] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
