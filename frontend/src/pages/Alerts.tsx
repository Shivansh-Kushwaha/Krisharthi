import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";
import {
  Bell, AlertTriangle, Droplets, Thermometer, Bug,
  Loader2, Clock, MessageCircle, Smartphone, ShieldAlert,
  CheckCircle, Lightbulb, MapPin
} from "lucide-react";
import { getNotificationHistory, type NotificationLog } from "@/services/notificationService";
import { getWeatherAlerts, type WeatherAlert } from "@/services/weatherAlertService";

interface AlertPreferences {
  rainfall_alerts: boolean;
  waterlogging_alerts: boolean;
  temperature_alerts: boolean;
  pest_alerts: boolean;
}

const Alerts = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>([]);
  const [preferences, setPreferences] = useState<AlertPreferences>({
    rainfall_alerts: true, waterlogging_alerts: true, temperature_alerts: true, pest_alerts: true,
  });

  // Weather alerts state
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchPreferences();
      loadNotificationLogs();
      fetchUserLocationAndAlerts();
    }
  }, [user]);

  const fetchUserLocationAndAlerts = async () => {
    setAlertsLoading(true);
    setAlertsError(null);
    try {
      // Get user's district from profile
      const res = await api.get('/profile/me');
      const profile = res.data.success ? res.data.data : null;

      const location = profile?.district || profile?.block || profile?.village || "Delhi";
      setUserLocation(location);

      const result = await getWeatherAlerts(location);
      setWeatherAlerts(result.alerts);
      setRecommendations(result.recommendations);
    } catch (error) {
      console.error("Error fetching weather alerts:", error);
      setAlertsError("Unable to fetch weather alerts at the moment. Please try again later.");
    } finally {
      setAlertsLoading(false);
    }
  };

  const loadNotificationLogs = async () => {
    const logs = await getNotificationHistory();
    setNotificationLogs(logs);
  };

  const fetchPreferences = async () => {
    try {
      const res = await api.get('/alerts');
      if (res.data.success && res.data.data) {
        const data = res.data.data;
        setPreferences({ 
          rainfall_alerts: data.rainfall_alerts ?? true, 
          waterlogging_alerts: data.waterlogging_alerts ?? true, 
          temperature_alerts: data.temperature_alerts ?? true, 
          pest_alerts: data.pest_alerts ?? true 
        });
      } else {
        await createDefaultPreferences();
      }
    } catch (error) {
      console.error("Error fetching preferences:", error);
      toast({ title: t("common.error"), description: "Failed to load alert preferences", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const createDefaultPreferences = async () => {
    try {
      await api.put('/alerts', preferences);
    } catch (error) {
      console.error("Error creating preferences:", error);
    }
  };

  const handleToggle = async (key: keyof AlertPreferences) => {
    const newPreferences = { ...preferences, [key]: !preferences[key] };
    setPreferences(newPreferences);
    setSaving(true);
    try {
      const res = await api.put('/alerts', newPreferences);
      if (!res.data.success) throw new Error("Failed to update preferences");
      toast({ title: t("common.success"), description: "Alert preferences updated" });
    } catch (error) {
      console.error("Error updating preferences:", error);
      toast({ title: t("common.error"), description: "Failed to update preferences", variant: "destructive" });
      setPreferences(preferences);
    } finally {
      setSaving(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    const s = severity.toLowerCase();
    if (s.includes("extreme") || s.includes("critical")) return "bg-destructive text-destructive-foreground";
    if (s.includes("severe") || s.includes("high")) return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
    if (s.includes("moderate") || s.includes("medium")) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100";
    return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent": return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">{t("alerts.sent")}</Badge>;
      case "pending": return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">{t("alerts.pending")}</Badge>;
      case "failed": return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">{t("alerts.failed")}</Badge>;
      default: return null;
    }
  };

  const formatDateTime = (utcStr: string) => {
    if (!utcStr) return "";
    try {
      return new Date(utcStr).toLocaleString();
    } catch {
      return utcStr;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="bg-gradient-primary rounded-2xl p-6 text-primary-foreground">
        <div className="flex items-center gap-3 mb-2">
          <Bell className="h-6 w-6" />
          <h1 className="text-2xl font-bold">{t("alerts.title")}</h1>
        </div>
        <p className="text-primary-foreground/90">{t("alerts.subtitle")}</p>
      </div>

      {/* Live Weather Alerts from Weatherbit */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-destructive" />
            {t("alerts.disasterWarning")}
            {userLocation && (
              <Badge variant="outline" className="ml-2 text-xs font-normal">
                <MapPin className="h-3 w-3 mr-1" /> {userLocation}
              </Badge>
            )}
          </CardTitle>
          <CardDescription>{t("alerts.disasterDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {alertsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
              <span className="text-sm text-muted-foreground">Fetching weather alerts...</span>
            </div>
          ) : alertsError ? (
            <div className="text-center py-6">
              <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">{alertsError}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={fetchUserLocationAndAlerts}>
                Retry
              </Button>
            </div>
          ) : (weatherAlerts.length === 0 || weatherAlerts[0].title =="Clear Weather")? (
            <>
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h4 className="font-medium text-foreground mb-1">🟢 Weather Conditions Normal</h4>
              <p className="text-sm text-muted-foreground">No weather alerts have been issued for your area at this time.</p>
            </div>
             {recommendations.length > 0 && (
                <Card className="border-primary/30 bg-primary/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-primary" />
                      Recommendations for Farmers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                          <span className="text-primary font-bold mt-0.5">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
              </>
          ) : (
            <>
              {weatherAlerts.map((alert, idx) => (
                <div key={idx} className="p-4 rounded-lg border border-destructive/30 bg-destructive/5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
                        <h4 className="font-semibold text-sm">{alert.title}</h4>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{alert.description}</p>
                    </div>
                    <Badge className={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-1 border-t border-border/50">
                    {alert.effective_utc && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Start: {formatDateTime(alert.effective_utc)}
                      </span>
                    )}
                    {alert.expires_utc && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Expires: {formatDateTime(alert.expires_utc)}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {/* Farmer Recommendations */}
              {recommendations.length > 0 && (
                <Card className="border-primary/30 bg-primary/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-primary" />
                      Recommendations for Farmers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                          <span className="text-primary font-bold mt-0.5">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alert Preferences */}
        {/* <Card>
          <CardHeader>
            <CardTitle>{t("alerts.preferences")}</CardTitle>
            <CardDescription>{t("alerts.chooseTypes")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {([
              { key: "rainfall_alerts" as const, icon: <Droplets className="h-5 w-5 text-primary" />, label: t("alerts.rainfallAlerts") },
              { key: "waterlogging_alerts" as const, icon: <AlertTriangle className="h-5 w-5 text-primary" />, label: t("alerts.waterloggingWarnings") },
              { key: "temperature_alerts" as const, icon: <Thermometer className="h-5 w-5 text-primary" />, label: t("alerts.temperatureExtremes") },
              { key: "pest_alerts" as const, icon: <Bug className="h-5 w-5 text-primary" />, label: t("alerts.pestAlerts") },
            ]).map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {item.icon}
                  <Label className="cursor-pointer">{item.label}</Label>
                </div>
                <Switch checked={preferences[item.key]} onCheckedChange={() => handleToggle(item.key)} disabled={saving} />
              </div>
            ))}
          </CardContent>
        </Card> */}

        {/* Notification Channels */}
        {/* <Card>
          <CardHeader>
            <CardTitle>{t("alerts.notificationChannels")}</CardTitle>
            <CardDescription>{t("alerts.channelsDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 text-green-600" />
                <Label className="cursor-pointer">{t("alerts.whatsappAlerts")}</Label>
              </div>
              <Switch checked={whatsappEnabled} onCheckedChange={setWhatsappEnabled} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-blue-600" />
                <Label className="cursor-pointer">{t("alerts.smsAlerts")}</Label>
              </div>
              <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
            </div>

            {/* Notification History 
            <div className="pt-2 border-t border-border">
              <h4 className="text-sm font-medium mb-2">{t("alerts.deliveryStatus")}</h4>
              <div className="space-y-2">
                {notificationLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between text-sm p-2 rounded bg-muted/50">
                    <div className="flex items-center gap-2">
                      {log.type === "whatsapp" ? <MessageCircle className="h-3 w-3 text-green-600" /> : <Smartphone className="h-3 w-3 text-blue-600" />}
                      <span className="text-xs truncate max-w-[150px]">{log.message}</span>
                    </div>
                    {getStatusBadge(log.status)}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card> */}
      </div>
    </div>
  );
};

export default Alerts;
