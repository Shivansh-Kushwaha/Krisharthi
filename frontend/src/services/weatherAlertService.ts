import api from "@/lib/axios";

export interface WeatherAlert {
  title: string;
  severity: string;
  description: string;
  effective_utc: string;
  expires_utc: string;
  regions: string[];
  uri: string;

}

export interface WeatherAlertResponse {
  alerts: WeatherAlert[];
  recommendations: string[];
  location: { lat: number; lon: number };
}

export const getWeatherAlerts = async (
  location: string
): Promise<WeatherAlertResponse> => {
  const res = await api.get(`/weather/alerts/${location}`);
  if (res.data.success) {
    return res.data.data as WeatherAlertResponse;
  }
  throw new Error(res.data.error || "Failed to fetch weather alerts");
};
