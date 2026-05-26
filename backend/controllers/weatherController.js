const axios = require('axios');

exports.getWeatherAlerts = async (req, res) => {
    try {
        const { location } = req.params;
        const apiKey = process.env.WEATHERBIT_API_KEY;
        const owmApiKey = process.env.OPENWEATHER_API_KEY;

        let finalLat, finalLon;

        // 1. Resolve Coordinates using OpenWeatherMap Geocoding API
        if (location && owmApiKey) {
            const geoRes = await axios.get(`http://api.openweathermap.org/geo/1.0/direct`, {
                params: { q: location, limit: 1, appid: owmApiKey }
            });
            // FIXED: OpenWeather returns an array directly, not inside a 'data' object.
            if (geoRes.data && geoRes.data.length > 0) {
                finalLat = geoRes.data[0].lat;
                finalLon = geoRes.data[0].lon;
            } else {
                return res.status(400).json({ success: false, error: "Could not find coordinates for location" });
            }
        }
        else {
            return res.status(400).json({ success: false, error: "lat/lon or location required" });
        }

        // 2. Fetch Alerts using Weatherbit
        const weatherRes = await axios.get(`https://api.weatherbit.io/v2.0/alerts?lat=${finalLat}&lon=${finalLon}&key=${apiKey}`);

        const data = weatherRes.data;
        const alerts = [];
        const recommendations = [];

        if (data.alerts && data.alerts.length > 0) {
            for (const alert of data.alerts) {
                alerts.push({
                    title: alert.title || alert.event || "Weather Alert",
                    severity: alert.severity || "Moderate",
                    description: alert.description || "No description provided.",
                    effective_utc: alert.effective_utc || new Date().toISOString(),
                    expires_utc: alert.expires_utc || new Date(Date.now() + 86400000).toISOString(),
                    regions: alert.regions || [],
                    uri: "#"
                });

                // Get AI Recommendation using local Ollama phi model
                try {
                    const prompt = `You are an agricultural expert. There is a weather alert: ${alert.title || alert.event}. Description: ${alert.description}. In detailed manner give 3 points  , what precaution should a farmer take?`;
                    const ollamaRes = await axios.post('http://localhost:11434/api/generate', {
                        model: 'phi',
                        prompt: prompt,
                        stream: false
                    });

                    if (ollamaRes.data && ollamaRes.data.response) {
                        recommendations.push(ollamaRes.data.response.trim());
                    }
                } catch (ollamaErr) {
                    console.error("Ollama API error:", ollamaErr.message);
                    // Fallback recommendations if Ollama is unreachable
                    if ((alert.title || alert.event || "").toLowerCase().includes('rain')) {
                        recommendations.push("Postpone fertilizer application.");
                    } else if ((alert.title || alert.event || "").toLowerCase().includes('heat')) {
                        recommendations.push("Increase irrigation frequency.");
                    } else {
                        recommendations.push("Take necessary precautions for severe weather.");
                    }
                }
            }
        }

        if (alerts.length === 0) {
            alerts.push({
                title: "Clear Weather",
                severity: "None",
                description: "No severe weather alerts for your area.",
                effective_utc: new Date().toISOString(),
                expires_utc: new Date(Date.now() + 86400000).toISOString(),
                regions: [],
                uri: "#"
            });
            recommendations.push("Good time for regular farm activities.");
        }

        const result = {
            alerts,
            recommendations: [...new Set(recommendations)],
            location: { lat: parseFloat(finalLat), lon: parseFloat(finalLon) }
        };

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Weather API error:", error.response?.data || error.message);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getWeather = async (req, res) => {
    try {
        const { lat, lon, location } = req.query;
        const owmApiKey = process.env.OPENWEATHER_API_KEY;
        const wbApiKey = process.env.WEATHERBIT_API_KEY;

        let finalLat = lat;
        let finalLon = lon;

        // 1. Resolve Coordinates using OpenWeather
        if (!finalLat || !finalLon) {
            if (!location) {
                return res.status(400).json({ success: false, error: "lat/lon or location required" });
            }

            const geoRes = await axios.get(`http://api.openweathermap.org/geo/1.0/direct`, {
                params: { q: location, limit: 1, appid: owmApiKey }
            });

            if (geoRes.data && geoRes.data.length > 0) {
                finalLat = geoRes.data[0].lat;
                finalLon = geoRes.data[0].lon;
            } else {
                return res.status(404).json({ success: false, error: "Location not found" });
            }
        }

        // 2. Fetch Current Weather using OpenWeather Free Tier
        const currentRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${finalLat}&lon=${finalLon}&units=metric&appid=${owmApiKey}`);
        const currentData = currentRes.data;

        // Fetch Forecast Weather using OpenWeather Free Tier (5 day / 3 hour)
        const forecastRes = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${finalLat}&lon=${finalLon}&units=metric&appid=${owmApiKey}`);
        
        // Group by day to get daily forecast
        const dailyForecasts = {};
        forecastRes.data.list.forEach(item => {
            const date = item.dt_txt.split(' ')[0];
            if (!dailyForecasts[date] || item.dt_txt.includes('12:00:00')) {
                dailyForecasts[date] = item;
            }
        });
        const dailyDataList = Object.values(dailyForecasts).slice(1, 6); // next 5 days

        // 3. Fetch Historical Weather (16 days) using Weatherbit
        const endDateObj = new Date();
        const startDateObj = new Date();
        startDateObj.setDate(endDateObj.getDate() - 16);

        const endDateStr = endDateObj.toISOString().split('T')[0];
        const startDateStr = startDateObj.toISOString().split('T')[0];

        let historical = [];
        try {
            const historyRes = await axios.get(`https://api.weatherbit.io/v2.0/history/daily?lat=${finalLat}&lon=${finalLon}&start_date=${startDateStr}&end_date=${endDateStr}&key=${wbApiKey}`);
            if (historyRes.data && historyRes.data.data) {
                historical = historyRes.data.data.map(dayData => ({
                    date: dayData.datetime,
                    temperature: dayData.temp,
                    rainfall: dayData.precip || 0,
                    description: 'Observed', 
                    icon: '01d'
                }));
            }
        } catch (historyErr) {
            console.error("Weatherbit historical fetch error:", historyErr.response?.data || historyErr.message);
            historical = Array.from({ length: 16 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (16 - i));
                return {
                    date: date.toISOString().split('T')[0],
                    temperature: 0,
                    rainfall: 0,
                    description: 'No data',
                    icon: '01d'
                };
            });
        }

        const data = {
            current: {
                temperature: currentData.main.temp,
                humidity: currentData.main.humidity,
                rainfall: currentData.rain?.['1h'] || 0,
                windSpeed: currentData.wind.speed,
                description: currentData.weather[0].description,
                icon: currentData.weather[0].icon
            },
            forecast: dailyDataList.map(day => ({
                date: day.dt_txt.split(' ')[0],
                temperature: day.main.temp,
                rainfall: day.rain?.['3h'] || 0,
                description: day.weather[0].description,
                icon: day.weather[0].icon
            })),
            historical: historical
        };

        res.status(200).json({ success: true, data });

    } catch (error) {
        console.error("Weather API error:", error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: "Failed to fetch weather data"
        });
    }
};
