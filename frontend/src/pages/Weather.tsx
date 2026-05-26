import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useWeather } from "@/hooks/useWeather";
import api from "@/lib/axios";
import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Cloud, Droplets, Thermometer, Wind, Loader2, TrendingUp, Calendar } from "lucide-react";
import { Line, LineChart, Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const Weather = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const { current, forecast, historical, loading: weatherLoading, error } = useWeather(location);

  useEffect(() => {
    if (user) fetchUserLocation();
  }, [user]);

  const fetchUserLocation = async () => {
    try {
      const res = await api.get('/profile/me');
      const data = res.data.data;
      if (!res.data.success) throw new Error("Failed to fetch profile");
      if (data?.district) {
        setLocation(`${data.district}`);
      } else {
        toast({ title: t("weather.locationNotSet"), description: t("weather.updateLocation"), variant: "destructive" });
      }
    } catch (error) {
      console.error("Error fetching location:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || weatherLoading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Card><CardHeader><CardTitle>Error</CardTitle><CardDescription>{error}</CardDescription></CardHeader></Card></div>;
  }

  if (!location) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Card><CardHeader><CardTitle>{t("weather.locationNotSet")}</CardTitle><CardDescription>{t("weather.updateLocation")}</CardDescription></CardHeader></Card></div>;
  }

  const chartConfig = {
    temperature: { label: `${t("weather.temperature")} (°C)`, color: "hsl(var(--primary))" },
    rainfall: { label: `${t("weather.rainfall")} (mm)`, color: "hsl(var(--accent))" },
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="bg-gradient-primary rounded-2xl p-6 text-primary-foreground">
        <div className="flex items-center gap-3 mb-2">
          <Cloud className="h-6 w-6" />
          <h1 className="text-2xl font-bold">{t("weather.title")}</h1>
        </div>
        <p className="text-primary-foreground/90">{t("weather.locationBased")} {location}</p>
      </div>

      {current && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Thermometer className="h-8 w-8 text-primary" />, label: t("weather.temperature"), value: `${current.temperature}°C`, sub: current.description },
            { icon: <Droplets className="h-8 w-8 text-primary" />, label: t("weather.humidity"), value: `${current.humidity}%`, sub: t("weather.moistureLevel") },
            { icon: <Droplets className="h-8 w-8 text-primary" />, label: t("weather.rainfall"), value: `${current.rainfall}mm`, sub: t("weather.last24h") },
            { icon: <Wind className="h-8 w-8 text-primary" />, label: t("weather.windSpeed"), value: `${current.windSpeed} km/h`, sub: t("weather.currentSpeed") },
          ].map((item, i) => (
            <Card key={i}>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{item.label}</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  {item.icon}
                  <div><div className="text-2xl font-bold">{item.value}</div><p className="text-xs text-muted-foreground">{item.sub}</p></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {[
        { title: t("weather.past7DaysTemp"), desc: t("weather.historicalTemp"), icon: <TrendingUp className="h-5 w-5" />, data: historical, type: "line", dataKey: "temperature" },
        { title: t("weather.past7DaysRain"), desc: t("weather.historicalRain"), icon: <Droplets className="h-5 w-5" />, data: historical, type: "bar", dataKey: "rainfall" },
        { title: t("weather.next7DaysTemp"), desc: t("weather.predictedTemp"), icon: <Calendar className="h-5 w-5" />, data: forecast, type: "line", dataKey: "temperature", dashed: true },
        { title: t("weather.next7DaysRain"), desc: t("weather.predictedRain"), icon: <Droplets className="h-5 w-5" />, data: forecast, type: "bar", dataKey: "rainfall", opacity: 0.7 },
      ].map((chart, i) => (
        <Card key={i}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">{chart.icon}{chart.title}</CardTitle>
            <CardDescription>{chart.desc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chart.type === "line" ? (
                  <LineChart data={chart.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" fontSize={12} tickFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                    <YAxis fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line type="monotone" dataKey={chart.dataKey} stroke={`var(--color-${chart.dataKey})`} strokeWidth={2} strokeDasharray={chart.dashed ? "5 5" : undefined} name={`${chart.dataKey === 'temperature' ? t("weather.temperature") : t("weather.rainfall")} ${chart.dataKey === 'temperature' ? '(°C)' : '(mm)'}`} />
                  </LineChart>
                ) : (
                  <BarChart data={chart.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" fontSize={12} tickFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                    <YAxis fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Bar dataKey={chart.dataKey} fill={`var(--color-${chart.dataKey})`} opacity={chart.opacity} name={`${t("weather.rainfall")} (mm)`} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default Weather;
