import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { useWeather } from "@/hooks/useWeather";
import api from "@/lib/axios";
import { Leaf, Droplets, Thermometer, Wind, Beaker, Sprout, AlertCircle, Loader2 } from "lucide-react";

export default function CropRecommendation() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [userLocation, setUserLocation] = useState("Delhi");
  
  const { current, loading: weatherLoading } = useWeather(userLocation);
  
  const [formData, setFormData] = useState({
    nitrogen: 50,
    phosphorus: 50,
    potassium: 50,
    temperature: 25,
    humidity: 60,
    ph: 6.5,
    rainfall: 100,
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{recommendedCrop: string, advice: string} | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (user) {
        try {
          const res = await api.get('/profile/me');
          if (res.data.success && res.data.data?.district) {
            setUserLocation(res.data.data.district);
          }
        } catch (error) {
          console.error("Failed to fetch profile", error);
        }
      }
    };
    fetchUserProfile();
  }, [user]);

  // Update form data automatically when weather data is loaded
  useEffect(() => {
    if (current && !weatherLoading) {
      setFormData(prev => ({
        ...prev,
        temperature: current.temperature || prev.temperature,
        humidity: current.humidity || prev.humidity,
        rainfall: current.rainfall || prev.rainfall
      }));
    }
  }, [current, weatherLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await api.post('/ml/recommend-crop', formData);
      if (response.data.success) {
        setResult(response.data.data);
      } else {
        setError(response.data.error || "Failed to get recommendation");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Server error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
          <Leaf className="h-8 w-8" />
          Crop Recommendation
        </h1>
        <p className="text-muted-foreground">
          Enter your soil and weather details to get the best crop recommendations for your farm.
        </p>
      </div>

      {/* Info Board */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" />
            Estimated Regional Data ({userLocation})
          </CardTitle>
          <CardDescription>
            We have pre-filled some inputs based on the current weather in your area. You can adjust these if you have more accurate local readings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="flex flex-col">
              <span className="text-sm text-muted-foreground flex items-center gap-1"><Thermometer className="h-4 w-4" /> Temp</span>
              <span className="font-semibold">{weatherLoading ? "..." : current?.temperature + " °C"}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground flex items-center gap-1"><Droplets className="h-4 w-4" /> Humidity</span>
              <span className="font-semibold">{weatherLoading ? "..." : current?.humidity + " %"}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground flex items-center gap-1"><Wind className="h-4 w-4" /> Rainfall</span>
              <span className="font-semibold">{weatherLoading ? "..." : current?.rainfall + " mm"}</span>
            </div>
             <div className="flex flex-col">
              <span className="text-sm text-muted-foreground flex items-center gap-1"><Beaker className="h-4 w-4" /> Avg pH</span>
              <span className="font-semibold">~6.5</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Soil & Environment Inputs</CardTitle>
          <CardDescription>Provide exact measurements if you have a recent soil test.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="space-y-2">
                <Label htmlFor="nitrogen" className="flex items-center gap-2">
                  <Sprout className="h-4 w-4 text-green-600" /> Nitrogen (N)
                </Label>
                <Input id="nitrogen" name="nitrogen" type="number" step="0.1" value={formData.nitrogen} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phosphorus" className="flex items-center gap-2">
                  <Sprout className="h-4 w-4 text-orange-500" /> Phosphorus (P)
                </Label>
                <Input id="phosphorus" name="phosphorus" type="number" step="0.1" value={formData.phosphorus} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="potassium" className="flex items-center gap-2">
                  <Sprout className="h-4 w-4 text-blue-500" /> Potassium (K)
                </Label>
                <Input id="potassium" name="potassium" type="number" step="0.1" value={formData.potassium} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="temperature" className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 text-red-500" /> Temperature (°C)
                </Label>
                <Input id="temperature" name="temperature" type="number" step="0.1" value={formData.temperature} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="humidity" className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-blue-400" /> Humidity (%)
                </Label>
                <Input id="humidity" name="humidity" type="number" step="0.1" value={formData.humidity} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ph" className="flex items-center gap-2">
                  <Beaker className="h-4 w-4 text-purple-500" /> Soil pH
                </Label>
                <Input id="ph" name="ph" type="number" step="0.1" value={formData.ph} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2 md:col-span-3 lg:col-span-1">
                <Label htmlFor="rainfall" className="flex items-center gap-2">
                  <Wind className="h-4 w-4 text-gray-500" /> Rainfall (mm)
                </Label>
                <Input id="rainfall" name="rainfall" type="number" step="0.1" value={formData.rainfall} onChange={handleInputChange} required />
              </div>

            </div>

            <Button type="submit" className="w-full md:w-auto" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Data...
                </>
              ) : (
                "Get Crop Recommendation"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Output Section */}
      {error && (
        <Card className="border-red-500 bg-red-50">
          <CardContent className="p-4 text-red-700">
            {error}
          </CardContent>
        </Card>
      )}

      {result && (
        <Card className="border-green-500 bg-green-50/50 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl text-green-800 flex items-center gap-2">
              <Leaf className="h-6 w-6" />
              Recommended Crop: <span className="capitalize">{result.recommendedCrop}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-green max-w-none">
              <div className="bg-white p-4 rounded-lg shadow-sm whitespace-pre-wrap">
                {result.advice}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
