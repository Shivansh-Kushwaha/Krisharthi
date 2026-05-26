import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/hooks/useLanguage";
import { checkEligibility, EligibleScheme } from "@/services/schemeEligibilityService";
import { listSchemes, DbScheme } from "@/services/schemesService";
import { Search, FileText, Calendar, MapPin, IndianRupee, ExternalLink, Filter, Target, MessageSquare, ClipboardCheck, Loader2, CheckCircle2, Youtube, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const Schemes = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dbSchemes, setDbSchemes] = useState<DbScheme[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<any | null>(null);

  // Eligibility checker state
  const [eligState, setEligState] = useState("");
  const [eligDistrict, setEligDistrict] = useState("");
  const [eligLandSize, setEligLandSize] = useState("");
  const [eligCropType, setEligCropType] = useState("");
  const [eligCategory, setEligCategory] = useState("");
  const [eligLoading, setEligLoading] = useState(false);
  const [eligResults, setEligResults] = useState<EligibleScheme[] | null>(null);

  useEffect(() => {
    listSchemes().then(setDbSchemes).catch((e) => console.error("DB schemes", e));
  }, []);

  // const hardcodedSchemes = [
  //   { id: "h1", title: "PM-KISAN Samman Nidhi", description: "Direct income support to farmer families owning cultivable land", category: "Income Support", amount: "₹6,000 per year", eligibility: "All landholding farmer families", deadline: "2024-03-31", status: "active", provider: "Central Government", application_link: "https://pmkisan.gov.in/", youtube_link: "https://www.youtube.com/watch?v=F0k9i0HlEow" },
  //   { id: "h2", title: "Organic Farming Promotion Scheme", description: "Financial assistance for transitioning to organic farming methods", category: "Organic Farming", amount: "₹50,000 per hectare", eligibility: "Small and marginal farmers", deadline: "2024-02-28", status: "active", provider: "Kerala Government", application_link: null, youtube_link: null },
  //   { id: "h3", title: "Soil Health Management", description: "Support for soil testing and nutrient management", category: "Soil Health", amount: "₹15,000 per hectare", eligibility: "All farmers", deadline: "2024-04-15", status: "active", provider: "State Government", application_link: null, youtube_link: null },
  //   { id: "h4", title: "Coconut Development Board Subsidy", description: "Support for coconut cultivation and processing units", category: "Horticulture", amount: "Up to ₹2,00,000", eligibility: "Coconut growers", deadline: "2024-01-20", status: "closing-soon", provider: "Central Government", application_link: null, youtube_link: null },
  //   { id: "h5", title: "Krishak Bandhu Scheme", description: "Comprehensive support for farmers including life insurance", category: "Insurance", amount: "₹5,000 + Insurance", eligibility: "All registered farmers", deadline: "2024-05-30", status: "active", provider: "State Government", application_link: null, youtube_link: null },
  //   { id: "h6", title: "Precision Farming Development", description: "Technology adoption support for modern farming methods", category: "Technology", amount: "₹1,00,000 per unit", eligibility: "Progressive farmers", deadline: "2024-02-10", status: "closing-soon", provider: "Central Government", application_link: null, youtube_link: null },
  // ];

  // Merge DB schemes (first, so new ones show on top) with hardcoded
  const schemes = [
    ...dbSchemes.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      category: s.category,
      amount: s.amount ?? "—",
      eligibility: s.eligibility ?? "—",
      deadline: s.deadline ?? "—",
      status: s.status,
      provider: s.provider ?? "—",
      application_link: s.application_link,
      youtube_link: s.youtube_link,
    })),
    // ...hardcodedSchemes,
  ];

  const categories = ["all", "Income Support", "Organic Farming", "Soil Health", "Horticulture", "Insurance", "Technology"];

  const filteredSchemes = schemes.filter((s) => {
    const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) || s.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-primary/15 text-primary";
      case "closing-soon":
      case "closing_soon": return "bg-accent text-accent-foreground";
      case "closed": return "bg-destructive/15 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active": return t("schemes.active");
      case "closing-soon":
      case "closing_soon": return t("schemes.closingSoon");
      case "closed": return t("schemes.closed");
      default: return "Unknown";
    }
  };

  const handleEligibilityCheck = async () => {
    if (!eligState || !eligLandSize || !eligCropType || !eligCategory) return;
    setEligLoading(true);
    const results = await checkEligibility({
      state: eligState,
      district: eligDistrict,
      landSize: parseFloat(eligLandSize),
      cropType: eligCropType,
      farmerCategory: eligCategory,
    });
    setEligResults(results);
    setEligLoading(false);
  };

  const states = ["Kerala", "Karnataka", "Tamil Nadu", "Andhra Pradesh", "Telangana", "Maharashtra", "Uttar Pradesh", "Bihar", "West Bengal", "Punjab", "Haryana", "Rajasthan", "Madhya Pradesh", "Gujarat", "Odisha"];

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="bg-gradient-warm rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <FileText className="h-6 w-6 text-foreground" />
          <h1 className="text-2xl font-bold text-foreground">{t("schemes.title")}</h1>
        </div>
        <p className="text-foreground/80">{t("schemes.subtitle")}</p>
      </div>

      {/* Eligibility Checker */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">{t("schemes.eligibilityChecker")}</CardTitle>
          </div>
          <CardDescription>{t("schemes.eligibilityDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>{t("schemes.selectState")}</Label>
              <Select value={eligState} onValueChange={setEligState}>
                <SelectTrigger><SelectValue placeholder={t("schemes.selectState")} /></SelectTrigger>
                <SelectContent>
                  {states.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t("schemes.enterDistrict")}</Label>
              <Input value={eligDistrict} onChange={(e) => setEligDistrict(e.target.value)} placeholder={t("schemes.enterDistrict")} />
            </div>
            <div>
              <Label>{t("schemes.landSizeAcres")}</Label>
              <Input type="number" value={eligLandSize} onChange={(e) => setEligLandSize(e.target.value)} placeholder="e.g. 3" />
            </div>
            <div>
              <Label>{t("schemes.cropType")}</Label>
              <Input value={eligCropType} onChange={(e) => setEligCropType(e.target.value)} placeholder="e.g. Rice, Coconut" />
            </div>
            <div>
              <Label>{t("schemes.farmerCategory")}</Label>
              <Select value={eligCategory} onValueChange={setEligCategory}>
                <SelectTrigger><SelectValue placeholder={t("schemes.farmerCategory")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">{t("schemes.small")}</SelectItem>
                  <SelectItem value="marginal">{t("schemes.marginal")}</SelectItem>
                  <SelectItem value="medium">{t("schemes.medium")}</SelectItem>
                  <SelectItem value="large">{t("schemes.large")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button variant="farmer" onClick={handleEligibilityCheck} disabled={eligLoading || !eligState || !eligLandSize || !eligCropType || !eligCategory}>
            {eligLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ClipboardCheck className="h-4 w-4 mr-2" />}
            {eligLoading ? t("schemes.checking") : t("schemes.checkEligibility")}
          </Button>

          {eligResults && (
            <div className="mt-4 space-y-3">
              <h4 className="font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {t("schemes.eligibleSchemes")} ({eligResults.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {eligResults.map((s) => (
                  <Card key={s.id} className="border-primary/20">
                    <CardContent className="p-4 space-y-2">
                      <p className="font-semibold text-sm">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.description}</p>
                      <div className="flex items-center gap-1 text-xs text-primary">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{t("schemes.eligibilityReason")}: {s.eligibilityReason}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">{s.amount}</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search/Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={t("schemes.searchPlaceholder")} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 mr-2" /><SelectValue placeholder={t("schemes.allCategories")} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c}>{c === "all" ? t("schemes.allCategories") : c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Scheme Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSchemes.map((scheme) => (
          <Card key={scheme.id} className="hover:shadow-soft transition-all duration-200 cursor-pointer flex flex-col" onClick={() => setSelectedScheme(scheme)}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={getStatusColor(scheme.status)}>{getStatusText(scheme.status)}</Badge>
                    <Badge variant="outline">{scheme.category}</Badge>
                  </div>
                  <CardTitle className="text-lg mb-2">{scheme.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{scheme.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-2"><IndianRupee className="h-4 w-4 text-green-600" /><span className="text-sm text-muted-foreground">{t("schemes.amount")}:</span><span className="font-semibold text-green-600 truncate">{scheme.amount}</span></div>
                <div className="flex items-center gap-2"><Target className="h-4 w-4 text-blue-600" /><span className="text-sm text-muted-foreground">{t("schemes.eligibility")}:</span><span className="text-sm truncate">{scheme.eligibility}</span></div>
              </div>
              <div className="flex gap-2 pt-2 mt-auto">
                <Button variant="farmer" size="sm" className="flex-1" onClick={(e) => { e.stopPropagation(); setSelectedScheme(scheme); }}>
                  <Info className="h-4 w-4 mr-2" /> View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSchemes.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">{t("schemes.noSchemes")}</h3>
            <p className="text-muted-foreground">{t("schemes.tryAdjusting")}</p>
          </CardContent>
        </Card>
      )}

      <Card className="bg-gradient-earth border-none">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-2">{t("schemes.needHelp")}</h3>
          <p className="text-muted-foreground mb-4">{t("schemes.helpDesc")}</p>
          <Button variant="farmer"><MessageSquare className="h-4 w-4 mr-2" />{t("schemes.getSupport")}</Button>
        </CardContent>
      </Card>

      {/* Scheme Details Modal */}
      <Dialog open={!!selectedScheme} onOpenChange={(open) => !open && setSelectedScheme(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedScheme && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={getStatusColor(selectedScheme.status)}>{getStatusText(selectedScheme.status)}</Badge>
                  <Badge variant="outline">{selectedScheme.category}</Badge>
                </div>
                <DialogTitle className="text-2xl">{selectedScheme.title}</DialogTitle>
                <DialogDescription className="text-base mt-2">
                  {selectedScheme.description}
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 bg-muted/30 p-4 rounded-xl border border-border">
                <div className="space-y-4">
                  <div>
                    <h4 className="flex items-center gap-2 font-semibold text-sm text-muted-foreground mb-1">
                      <IndianRupee className="h-4 w-4 text-green-600" /> Financial Benefit
                    </h4>
                    <p className="font-medium">{selectedScheme.amount}</p>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-2 font-semibold text-sm text-muted-foreground mb-1">
                      <Target className="h-4 w-4 text-blue-600" /> Eligibility Criteria
                    </h4>
                    <p className="font-medium text-sm leading-relaxed">{selectedScheme.eligibility}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="flex items-center gap-2 font-semibold text-sm text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4 text-orange-500" /> Application Deadline
                    </h4>
                    <p className="font-medium">{selectedScheme.deadline}</p>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-2 font-semibold text-sm text-muted-foreground mb-1">
                      <MapPin className="h-4 w-4 text-purple-600" /> Offered By
                    </h4>
                    <p className="font-medium">{selectedScheme.provider}</p>
                  </div>
                </div>
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-3 pt-2">
                {selectedScheme.youtube_link && (
                  <Button variant="outline" className="flex-1 sm:flex-none border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => window.open(selectedScheme.youtube_link, '_blank')}>
                    <Youtube className="mr-2 h-4 w-4" /> Watch Process
                  </Button>
                )}
                {selectedScheme.application_link ? (
                  <Button variant="farmer" className="flex-1" onClick={() => window.open(selectedScheme.application_link, '_blank')}>
                    Apply Now <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button variant="farmer" className="flex-1" disabled>
                    Application Link Unavailable
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Schemes;
