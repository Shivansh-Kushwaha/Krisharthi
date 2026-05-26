import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useLanguage } from "@/hooks/useLanguage";
import {
  Bug, MessageSquare, MapPin, Users,
  TrendingUp, TrendingDown, BarChart3, Info
} from "lucide-react";
import {
  fetchPestAnalysis, fetchQueryDistribution,
  fetchSchemeInterest, fetchDistrictEngagement,
  PestAnalysis, QueryDistribution, SchemeInterest, DistrictEngagement
} from "@/services/adminAnalyticsService";

const Analytics = () => {
  const { t } = useLanguage();
  const [pests, setPests] = useState<PestAnalysis[]>([]);
  const [queries, setQueries] = useState<QueryDistribution[]>([]);
  const [schemes, setSchemes] = useState<SchemeInterest[]>([]);
  const [districts, setDistricts] = useState<DistrictEngagement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchPestAnalysis(),
      fetchQueryDistribution(),
      fetchSchemeInterest(),
      fetchDistrictEngagement(),
    ]).then(([p, q, s, d]) => {
      setPests(p);
      setQueries(q);
      setSchemes(s);
      setDistricts(d);
      setLoading(false);
    });
  }, []);

  const maxSchemeCount = Math.max(...schemes.map((s) => s.interactionCount), 1);

  const getHeatColor = (count: number) => {
    const ratio = count / maxSchemeCount;
    if (ratio > 0.75) return "bg-primary text-primary-foreground";
    if (ratio > 0.5) return "bg-primary/70 text-primary-foreground";
    if (ratio > 0.25) return "bg-primary/40 text-foreground";
    return "bg-primary/15 text-foreground";
  };

  const engagementColor = (level: string) => {
    if (level === "High") return "default" as const;
    if (level === "Medium") return "secondary" as const;
    return "outline" as const;
  };

  if (loading) {
    return (
      <div className="space-y-6 pb-20 lg:pb-6">
        <div><Skeleton className="h-8 w-48 mb-2" /><Skeleton className="h-4 w-72" /></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("analytics.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("analytics.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pest Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bug className="h-5 w-5 text-primary" />
              {t("analytics.pestAnalysis")}
            </CardTitle>
            <CardDescription>{t("analytics.pestDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pests.map((pest, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-medium text-muted-foreground w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate">{pest.pestName}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-semibold">{pest.detectionCount}</span>
                      <span className={`flex items-center text-xs ${pest.lastWeekChangePercent > 0 ? 'text-destructive' : 'text-green-600'}`}>
                        {pest.lastWeekChangePercent > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                        {Math.abs(pest.lastWeekChangePercent)}%
                      </span>
                    </div>
                  </div>
                  <Progress value={(pest.detectionCount / pests[0].detectionCount) * 100} className="h-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Query Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5 text-primary" />
              {t("analytics.queryDistribution")}
            </CardTitle>
            <CardDescription>{t("analytics.queryDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {queries.map((q, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{q.category}</span>
                  <span className="text-xs text-muted-foreground">{q.count} ({q.percentage}%)</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${q.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Scheme Interest Heatmap */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-primary" />
              {t("analytics.schemeHeatmap")}
            </CardTitle>
            <CardDescription>{t("analytics.schemeHeatmapDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {schemes.map((s, i) => (
                <Tooltip key={i}>
                  <TooltipTrigger asChild>
                    <div className={`rounded-lg p-3 text-center cursor-default transition-colors ${getHeatColor(s.interactionCount)}`}>
                      <p className="text-xs font-medium truncate">{s.districtName}</p>
                      <p className="text-lg font-bold">{s.interactionCount}</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-medium">{s.districtName}</p>
                    <p className="text-xs">{t("analytics.schemeInteractions")}: {s.interactionCount}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
              <Info className="h-3 w-3" />
              <span>{t("analytics.heatmapLegend")}</span>
              <div className="flex gap-1 ml-auto">
                <div className="h-3 w-6 rounded bg-primary/15" />
                <div className="h-3 w-6 rounded bg-primary/40" />
                <div className="h-3 w-6 rounded bg-primary/70" />
                <div className="h-3 w-6 rounded bg-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* District Engagement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" />
              {t("analytics.districtEngagement")}
            </CardTitle>
            <CardDescription>{t("analytics.engagementDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {districts.map((d, i) => (
              <div key={i} className="p-3 rounded-lg border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{d.districtName}</span>
                  <Badge variant={engagementColor(d.engagementLevel)}>{d.engagementLevel}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-foreground">{d.activeUsers.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">{t("analytics.activeUsers")}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{d.queryVolume.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">{t("analytics.queryVolume")}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{d.alertSubscriptionRate}%</p>
                    <p className="text-[10px] text-muted-foreground">{t("analytics.alertRate")}</p>
                  </div>
                </div>
                <Progress value={d.alertSubscriptionRate} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
