import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLanguage } from "@/hooks/useLanguage";
import {
  TrendingUp, TrendingDown, Search, RefreshCw, IndianRupee, MapPin,
  Clock, ShoppingCart, BarChart3, Lightbulb, ArrowUpDown,
} from "lucide-react";
import {
  fetchMarketPricesFromAPI, fetchStates, getHistoricalPrices, getPricePredictions,
  getMarketInsights, type MarketPrice, type PricePrediction, type MarketInsight,
} from "@/services/marketApi";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

const Market = () => {
  const { t, language } = useLanguage();
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState("all");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCommodity, setSelectedCommodity] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRow, setSelectedRow] = useState<MarketPrice | null>(null);
  const [predictions, setPredictions] = useState<PricePrediction[]>([]);
  const [historicalData, setHistoricalData] = useState<{ date: string; price: number }[]>([]);
  const [insights, setInsights] = useState<MarketInsight[]>([]);
  const [sortBy, setSortBy] = useState<"price_high" | "price_low">("price_high");

  useEffect(() => {
    fetchStates().then(setStates);
    loadPrices();
  }, []);

  const loadPrices = async () => {
    setLoading(true);
    const state = selectedState === "all" ? undefined : selectedState;
    const result = await fetchMarketPricesFromAPI(state, selectedDistrict || undefined, selectedCommodity || undefined);
    setPrices(result.records);
    setInsights(getMarketInsights(result.records));
    setLoading(false);
  };

  useEffect(() => {
    const fetchTrends = async () => {
      if (selectedRow) {
        const modalPrice = selectedRow.modal_price || 2000;
        const preds = await getPricePredictions(selectedRow.commodity, modalPrice);
        setPredictions(preds);
        const hist = await getHistoricalPrices(selectedRow.commodity, modalPrice);
        setHistoricalData(hist);
      }
    };
    fetchTrends();
  }, [selectedRow]);

  const filtered = prices
    .filter((p) => {
      if (searchTerm && !p.commodity.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => sortBy === "price_high" ? b.modal_price - a.modal_price : a.modal_price - b.modal_price);

  const uniqueDistricts = [...new Set(prices.map((p) => p.district).filter(Boolean))];
  const uniqueCommodities = [...new Set(prices.map((p) => p.commodity).filter(Boolean))];

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Header */}
      <div className="bg-gradient-warm rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <ShoppingCart className="h-6 w-6 text-foreground" />
          <h1 className="text-2xl font-bold text-foreground">{t("market.title")}</h1>
        </div>
        <p className="text-foreground/80">{t("market.subtitle")}</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Select value={selectedState} onValueChange={(v) => { setSelectedState(v); }}>
              <SelectTrigger>
                <MapPin className="h-4 w-4 mr-2 shrink-0" />
                <SelectValue placeholder={t("market.selectState")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("market.allStates")}</SelectItem>
                {states.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={selectedDistrict || "all"} onValueChange={(v) => setSelectedDistrict(v === "all" ? "" : v)}>
              <SelectTrigger>
                <SelectValue placeholder={t("market.selectDistrict")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("market.allDistricts")}</SelectItem>
                {uniqueDistricts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={selectedCommodity || "all"} onValueChange={(v) => setSelectedCommodity(v === "all" ? "" : v)}>
              <SelectTrigger>
                <SelectValue placeholder={t("market.selectCommodity")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("market.allCommodities")}</SelectItem>
                {uniqueCommodities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={t("market.searchPlaceholder")} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>

            <Button variant="outline" onClick={loadPrices} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              {t("market.refresh")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      {insights.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              {t("market.aiInsights")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <Badge variant="outline" className="shrink-0 text-[10px] mt-0.5">
                  {insight.type === "best_market" ? "📍" : insight.type === "price_rising" ? "📈" : "💡"}
                </Badge>
                <p className="text-foreground/80">{language === "hi" ? insight.messageHi : insight.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="table" className="space-y-4">
        <TabsList>
          <TabsTrigger value="table" className="gap-1.5"><ArrowUpDown className="h-3.5 w-3.5" />{t("market.priceTable")}</TabsTrigger>
          <TabsTrigger value="trends" className="gap-1.5"><BarChart3 className="h-3.5 w-3.5" />{t("market.priceTrends")}</TabsTrigger>
        </TabsList>

        {/* Price Table */}
        <TabsContent value="table">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i}><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">{t("market.noData")}</h3>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex justify-end mb-2">
                <Button variant="ghost" size="sm" onClick={() => setSortBy(sortBy === "price_high" ? "price_low" : "price_high")} className="text-xs">
                  <ArrowUpDown className="h-3 w-3 mr-1" />
                  {sortBy === "price_high" ? t("market.sortHighest") : t("market.sortLowest")}
                </Button>
              </div>
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("market.commodity")}</TableHead>
                      <TableHead>{t("market.marketName")}</TableHead>
                      <TableHead>{t("market.district")}</TableHead>
                      <TableHead className="text-right">{t("market.minPrice")}</TableHead>
                      <TableHead className="text-right">{t("market.maxPrice")}</TableHead>
                      <TableHead className="text-right">{t("market.modalPrice")}</TableHead>
                      <TableHead>{t("market.arrivalDate")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((item) => (
                      <TableRow key={item.id} className={`cursor-pointer transition-colors ${selectedRow?.id === item.id ? "bg-accent" : "hover:bg-muted/50"}`} onClick={() => setSelectedRow(item)}>
                        <TableCell className="font-medium">{item.commodity}</TableCell>
                        <TableCell className="text-muted-foreground">{item.market || "-"}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3 w-3" />{item.district}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">₹{item.min_price.toLocaleString()}</TableCell>
                        <TableCell className="text-right">₹{item.max_price.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-semibold">
                          <span className="flex items-center justify-end gap-1">
                            <IndianRupee className="h-3.5 w-3.5 text-primary" />
                            {item.modal_price.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />{item.arrival_date}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Price Trends */}
        <TabsContent value="trends">
          {selectedRow ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("market.historicalTrend")} — {selectedRow.commodity}</CardTitle>
                  <CardDescription>{t("market.last30Days")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={historicalData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} className="text-muted-foreground" />
                        <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                        <RechartsTooltip contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                        <Area type="monotone" dataKey="price" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.1)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("market.pricePrediction")} — {selectedRow.commodity}</CardTitle>
                  <CardDescription>{t("market.next30Days")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={predictions.slice(0, 30)}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <RechartsTooltip contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                        <Line type="monotone" dataKey="predictedPrice" stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary" className="text-[10px]">{t("market.prediction")}</Badge>
                    {t("market.predictionDisclaimer")}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">{t("market.selectCommodityForTrends")}</h3>
                <p className="text-sm text-muted-foreground">{t("market.clickRowToViewTrends")}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Market;
