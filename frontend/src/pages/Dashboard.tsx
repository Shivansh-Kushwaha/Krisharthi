import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/hooks/useLanguage";
import { 
  MessageSquare, AlertTriangle, FileText, TrendingUp,
  Cloud, Droplets, Thermometer, Wind, Plus, ArrowRight,
  Bell, RefreshCw
} from "lucide-react";
import heroImage from "@/assets/kerala-agriculture-hero.jpg";
import { useWeather } from "@/hooks/useWeather";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import { getNotificationHistory, NotificationLog } from "@/services/notificationService";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [userLocation, setUserLocation] = useState("Delhi");
  const [activityStats, setActivityStats] = useState({ questionsAsked: 0, schemesApplied: 0, alertsReceived: 0 });
  const [alerts, setAlerts] = useState<NotificationLog[]>([]);
  
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (user) {
        try {
          const res = await api.get('/profile/me');
          if (res.data.success && res.data.data?.district) {
            setUserLocation(res.data.data.district);
          }
          const statsRes = await api.get('/profile/activity');
          if (statsRes.data.success) {
            setActivityStats(statsRes.data.data);
          }
        } catch (error) {
          console.error("Failed to fetch profile/stats", error);
        }
      }
    };
    
    const fetchAlerts = async () => {
      const history = await getNotificationHistory();
      setAlerts(history.slice(0, 3)); // show top 3
    };

    fetchUserProfile();
    fetchAlerts();
  }, [user]);

  const { current, loading: weatherLoading, error: weatherError, refetch } = useWeather(userLocation);
  
  const quickActions = [
    { title: t("dashboard.askAQuestion"), description: t("dashboard.getInstantAdvice"), icon: MessageSquare, variant: "farmer" as const, href: "/queries" },
    { title: t("dashboard.viewSchemes"), description: t("dashboard.govPrograms"), icon: FileText, variant: "warm" as const, href: "/schemes" },
    { title: t("dashboard.checkWeather"), description: t("dashboard.sevenDayForecast"), icon: Cloud, variant: "outline" as const, href: "/weather" },
  ];



  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="relative rounded-2xl overflow-hidden shadow-warm">
        <img src={heroImage} alt="Kerala Agriculture" className="w-full h-48 lg:h-64 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40">
          <div className="flex flex-col justify-center h-full p-6 text-primary-foreground">
            <h1 className="text-2xl lg:text-3xl font-bold mb-2">{t("dashboard.welcome")}</h1>
            <p className="text-primary-foreground/90 mb-4">{t("dashboard.subtitle")}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Card key={index} className="hover:shadow-soft transition-all duration-200 cursor-pointer" onClick={() => navigate(action.href)}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Icon className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-lg">{action.title}</CardTitle>
                <CardDescription>{action.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant={action.variant} size="sm" className="w-full" onClick={(e) => { e.stopPropagation(); navigate(action.href); }}>
                  {t("dashboard.getStarted")}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5 text-primary" />
                {t("dashboard.todaysWeather")} - {userLocation}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={refetch} disabled={weatherLoading}>
                <RefreshCw className={`h-4 w-4 ${weatherLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {weatherLoading ? (
              <div className="grid grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
              </div>
            ) : weatherError ? (
              <p className="text-sm text-destructive">{weatherError}</p>
            ) : current ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 text-orange-500" />
                  <span className="text-sm text-muted-foreground">{t("dashboard.temperature")}</span>
                  <span className="font-semibold ml-auto">{current.temperature}°C</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-blue-500" />
                  <span className="text-sm text-muted-foreground">{t("dashboard.humidity")}</span>
                  <span className="font-semibold ml-auto">{current.humidity}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cloud className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-muted-foreground">{t("dashboard.rainfall")}</span>
                  <span className="font-semibold ml-auto">{current.rainfall}mm</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wind className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">{t("dashboard.windSpeed")}</span>
                  <span className="font-semibold ml-auto">{current.windSpeed} km/h</span>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              {t("dashboard.yourActivity")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{t("dashboard.questionsAsked")}</span>
                <span className="font-semibold">{activityStats.questionsAsked}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{t("dashboard.schemesApplied")}</span>
                <span className="font-semibold">{activityStats.schemesApplied}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{t("dashboard.alertsReceived")}</span>
                <span className="font-semibold">{activityStats.alertsReceived}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            {t("dashboard.recentAlerts")}
          </CardTitle>
          <CardDescription>{t("dashboard.stayUpdated")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No alerts available at this time.</p>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                  <AlertTriangle className={`h-5 w-5 mt-0.5 ${alert.type === 'whatsapp' ? 'text-green-500' : 'text-blue-500'}`} />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{alert.message}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{alert.type.toUpperCase()}</Badge>
                      <span className="text-xs text-muted-foreground">{new Date(alert.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <Button variant="outline" className="w-full mt-4" onClick={() => navigate("/alerts")}>
            {t("dashboard.viewAllAlerts")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
