export interface TransparencyData {
  confidence: number;
  sources: string[];
  reliabilityLevel: "High" | "Moderate" | "Experimental";
}

const sourcePool = [
  "Weather API",
  "Market ENUM API",
  "Government Scheme DB",
  "Crop Knowledge Base",
];

export const getTransparencyData = (responseText: string): TransparencyData => {
  // Rule-based mock logic
  const hasWeather = /rain|weather|temperature|humidity|wind/i.test(responseText);
  const hasMarket = /price|market|cost|quintal/i.test(responseText);
  const hasScheme = /scheme|subsidy|government|policy/i.test(responseText);
  const hasCrop = /crop|disease|pest|treatment|prevention|soil|fertilizer/i.test(responseText);

  const sources: string[] = [];
  if (hasWeather) sources.push("Weather API");
  if (hasMarket) sources.push("Market ENUM API");
  if (hasScheme) sources.push("Government Scheme DB");
  if (hasCrop) sources.push("Crop Knowledge Base");

  // Default: at least one source
  if (sources.length === 0) {
    sources.push(sourcePool[Math.floor(Math.random() * sourcePool.length)]);
  }

  let reliabilityLevel: TransparencyData["reliabilityLevel"];
  let confidence: number;

  if (sources.length >= 3) {
    reliabilityLevel = "High";
    confidence = 85 + Math.floor(Math.random() * 10);
  } else if (sources.length === 2) {
    reliabilityLevel = "Moderate";
    confidence = 65 + Math.floor(Math.random() * 15);
  } else {
    reliabilityLevel = "Experimental";
    confidence = 45 + Math.floor(Math.random() * 20);
  }

  return { confidence, sources, reliabilityLevel };
};
