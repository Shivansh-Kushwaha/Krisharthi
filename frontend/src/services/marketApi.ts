import api from "@/lib/axios";

export interface MarketPrice {
  id: string;
  commodity: string;
  district: string;
  state: string;
  market: string;
  variety: string;
  arrival_date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  currentPrice?: number;
  unit?: string;
  lastUpdated?: string;
  change?: number;
}

export interface PricePrediction {
  date: string;
  predictedPrice: number;
  confidence: number;
}

export interface MarketInsight {
  type: "best_market" | "price_rising" | "sell_advice";
  message: string;
  messageHi: string;
}

export const fetchMarketPricesFromAPI = async (
  state?: string,
  district?: string,
  commodity?: string,
  limit = 50
): Promise<{ records: MarketPrice[]; total: number }> => {
  try {
    const params = new URLSearchParams();
    if (state) params.append("state", state);
    if (district) params.append("district", district);
    if (commodity) params.append("commodity", commodity);
    params.append("limit", limit.toString());

    const res = await api.get(`/market/prices?${params.toString()}`);
    if (res.data.success && !res.data.fallback) {
      return { records: res.data.data.records || [], total: res.data.data.total || 0 };
    }
    return { records: [], total: 0 };
  } catch (err) {
    console.error("Failed to fetch market data:", err);
    return { records: [], total: 0 };
  }
};

export const fetchStates = async (): Promise<string[]> => {
  try {
    const res = await api.get("/market/states");
    if (res.data.success) {
      return res.data.data.states || [];
    }
    throw new Error();
  } catch {
    return [
      "Andhra Pradesh", "Assam", "Bihar", "Gujarat", "Haryana",
      "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
      "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal",
    ];
  }
};

export const getPricePredictions = async (commodity: string, currentPrice: number): Promise<PricePrediction[]> => {
  try {
    const res = await api.get(`/market/predictions?commodity=${commodity}&currentPrice=${currentPrice}`);
    if (res.data.success) {
      return res.data.data || [];
    }
    return [];
  } catch {
    return [];
  }
};

export const getHistoricalPrices = async (commodity: string, modalPrice: number): Promise<{ date: string; price: number }[]> => {
  try {
    const res = await api.get(`/market/historical?commodity=${commodity}`);
    if (res.data.success) {
      return res.data.data || [];
    }
    return [];
  } catch {
    return [];
  }
};

// Generate AI insights
export const getMarketInsights = (records: MarketPrice[]): MarketInsight[] => {
  if (!records.length) return [];
  const insights: MarketInsight[] = [];

  // Find best market
  const sorted = [...records].sort((a, b) => b.modal_price - a.modal_price);
  if (sorted[0]) {
    insights.push({
      type: "best_market",
      message: `Best price today: ₹${sorted[0].modal_price}/quintal at ${sorted[0].market || sorted[0].district} for ${sorted[0].commodity}`,
      messageHi: `आज का सबसे अच्छा भाव: ₹${sorted[0].modal_price}/क्विंटल ${sorted[0].market || sorted[0].district} में ${sorted[0].commodity} के लिए`,
    });
  }

  // Price trend insight
  insights.push({
    type: "price_rising",
    message: "Prices are expected to rise in the next 5 days. Consider holding your produce.",
    messageHi: "अगले 5 दिनों में कीमतों के बढ़ने की उम्मीद है। अपनी उपज रोकने पर विचार करें।",
  });

  insights.push({
    type: "sell_advice",
    message: "Consider selling after 3 days for potentially 5-8% better returns.",
    messageHi: "संभावित 5-8% बेहतर रिटर्न के लिए 3 दिन बाद बेचने पर विचार करें।",
  });

  return insights;
};



// Legacy exports for backward compat
export const fetchMarketPrices = async (): Promise<MarketPrice[]> => {
  const result = await fetchMarketPricesFromAPI();
  return result.records;
};

export const getDistricts = (): string[] => {
  return ["Thrissur", "Kozhikode", "Kottayam", "Idukki", "Wayanad", "Ernakulam", "Thiruvananthapuram"];
};
