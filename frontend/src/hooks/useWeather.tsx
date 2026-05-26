import { useState, useEffect, useCallback } from "react";
import api from "@/lib/axios";

interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
  icon: string;
}

interface ForecastDay {
  date: string;
  temperature: number;
  rainfall: number;
  description: string;
  icon: string;
}

interface WeatherResponse {
  current: WeatherData | null;
  forecast: ForecastDay[];
  historical: ForecastDay[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useWeather = (location: string): WeatherResponse => {
  const [current, setCurrent] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [historical, setHistorical] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeatherData = useCallback(async () => {
    if (!location) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("Fetching weather for:", location);
      const res = await api.get('/weather', {
        params: { location }
      });

      if (!res.data.success) {
        throw new Error(res.data.error || "Failed to fetch weather data");
      }

      const data = res.data.data;

      setCurrent(data.current);
      setForecast(data.forecast);
      setHistorical(data.historical);
      
      console.log("Weather data received:", data);

    } catch (err) {
      console.error("Error fetching weather data:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch weather data");
    } finally {
      setLoading(false);
    }
  }, [location]);

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  return { current, forecast, historical, loading, error, refetch: fetchWeatherData };
};
