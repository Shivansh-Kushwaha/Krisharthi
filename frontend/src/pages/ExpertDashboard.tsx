import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoles } from "@/hooks/useRole";
import {
  ExpertQuery,
  answerExpertQuery,
  listAllExpertQueries,
} from "@/services/expertQueryService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, LogOut, MessageSquare, CheckCircle2, Clock, ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";

const ExpertDashboard = () => {
  const { user, signOut } = useAuth();
  const { isSuperAdmin } = useRoles();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [queries, setQueries] = useState<ExpertQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ExpertQuery | null>(null);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState<"pending" | "answered">("pending");

  const load = async () => {
    setLoading(true);
    try {
      const rows = await listAllExpertQueries();
      setQueries(rows);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async () => {
    if (!selected || !answer.trim()) return;
    setSubmitting(true);
    try {
      await answerExpertQuery(selected.id, answer.trim());
      toast({ title: "Answer submitted", description: "The farmer will see your response." });
      setSelected(null);
      setAnswer("");
      await load();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/auth");
  };

  const filtered = queries.filter((q) => q.status === tab);

  return (
    <div className="min-h-screen bg-gradient-earth">
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground">Expert Dashboard</h1>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {isSuperAdmin && (
              <Link to="/super-admin">
                <Button variant="outline" size="sm">Super Admin</Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-4">
        {selected ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Answer farmer's question</CardTitle>
                  <CardDescription>Submitted {new Date(selected.created_at).toLocaleString()}</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs font-semibold text-muted-foreground mb-1">FARMER'S QUESTION</p>
                <p className="text-sm whitespace-pre-wrap">{selected.question}</p>
              </div>
              {selected.ai_answer && (
                <div className="rounded-lg border border-border bg-muted/30 p-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">AI ANSWER (for reference)</p>
                  <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{selected.ai_answer}</ReactMarkdown>
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">YOUR RESPONSE</p>
                <Textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={8}
                  placeholder="Write a clear, practical answer. Markdown supported."
                />
              </div>
              <Button onClick={handleSubmit} disabled={!answer.trim() || submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                Submit answer
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
            <TabsList>
              <TabsTrigger value="pending">
                <Clock className="h-4 w-4 mr-1" /> Pending
                <Badge variant="secondary" className="ml-2">
                  {queries.filter((q) => q.status === "pending").length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="answered">
                <CheckCircle2 className="h-4 w-4 mr-1" /> Answered
                <Badge variant="secondary" className="ml-2">
                  {queries.filter((q) => q.status === "answered").length}
                </Badge>
              </TabsTrigger>
            </TabsList>
            <TabsContent value={tab} className="space-y-3 mt-4">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : filtered.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <MessageSquare className="h-10 w-10 mx-auto mb-2 opacity-50" />
                    <p>No {tab} queries.</p>
                  </CardContent>
                </Card>
              ) : (
                filtered.map((q) => (
                  <Card
                    key={q.id}
                    className="cursor-pointer hover:shadow-soft transition-all"
                    onClick={() => {
                      setSelected(q);
                      setAnswer(q.expert_answer ?? "");
                    }}
                  >
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={q.status === "pending" ? "secondary" : "default"}>
                          {q.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(q.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm line-clamp-2">{q.question}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
};

export default ExpertDashboard;
