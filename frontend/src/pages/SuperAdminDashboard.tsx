import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  getPlatformStats,
  createExpertInvite,
  listInvites,
  grantExpertRoleById,
  revokeExpertRoleById,
  listExperts,
  ExpertInvite,
} from "@/services/adminService";
import { DbScheme, createScheme, deleteScheme, listSchemes, updateScheme } from "@/services/schemesService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart3,
  FileText,
  UserPlus,
  Users,
  MessageSquare,
  Loader2,
  LogOut,
  Trash2,
  Plus,
  Copy,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SuperAdminDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalFarmers: 0,
    totalQueries: 0,
    totalExpertQueries: 0,
    pendingExpertQueries: 0,
    totalSchemes: 0,
  });
  const [invites, setInvites] = useState<ExpertInvite[]>([]);
  const [experts, setExperts] = useState<{ user_id: string; created_at: string }[]>([]);
  const [schemes, setSchemes] = useState<DbScheme[]>([]);
  const [loading, setLoading] = useState(true);

  // Invite form
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  // Grant by user id
  const [grantUserId, setGrantUserId] = useState("");
  const [granting, setGranting] = useState(false);

  // Scheme form
  const [sForm, setSForm] = useState({
    title: "",
    description: "",
    category: "",
    status: "active" as "active" | "closing-soon" | "closed",
    amount: "",
    eligibility: "",
    deadline: "",
    provider: "",
    application_link: "",
  });
  const [creatingScheme, setCreatingScheme] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, inv, exp, sch] = await Promise.all([
        getPlatformStats(),
        listInvites(),
        listExperts(),
        listSchemes(),
      ]);
      setStats(s);
      setInvites(inv);
      setExperts(exp);
      setSchemes(sch);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      const inv = await createExpertInvite(inviteEmail.trim());
      toast({
        title: "Invite created",
        description: `Share this token with ${inv.email}: ${inv.token}`,
      });
      setInviteEmail("");
      await loadAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setInviting(false);
    }
  };

  const handleGrant = async () => {
    if (!grantUserId.trim()) return;
    setGranting(true);
    try {
      await grantExpertRoleById(grantUserId.trim());
      toast({ title: "Expert role granted" });
      setGrantUserId("");
      await loadAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setGranting(false);
    }
  };

  const handleRevoke = async (userId: string) => {
    try {
      await revokeExpertRoleById(userId);
      toast({ title: "Expert role revoked" });
      await loadAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleCreateScheme = async () => {
    if (!sForm.title || !sForm.description || !sForm.category) {
      toast({ title: "Missing fields", description: "Title, description and category are required.", variant: "destructive" });
      return;
    }
    setCreatingScheme(true);
    try {
      await createScheme({
        ...sForm,
        amount: sForm.amount || null,
        eligibility: sForm.eligibility || null,
        deadline: sForm.deadline || null,
        provider: sForm.provider || null,
        application_link: sForm.application_link || null,
      } as any);
      toast({ title: "Scheme added", description: "Now visible on the Schemes page." });
      setSForm({ title: "", description: "", category: "", status: "active", amount: "", eligibility: "", deadline: "", provider: "", application_link: "" });
      await loadAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setCreatingScheme(false);
    }
  };

  const handleDeleteScheme = async (id: string) => {
    if (!confirm("Delete this scheme?")) return;
    try {
      await deleteScheme(id);
      toast({ title: "Scheme deleted" });
      await loadAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleToggleSchemeStatus = async (s: DbScheme) => {
    const next = s.status === "active" ? "closed" : "active";
    try {
      await updateScheme(s.id, { status: next });
      toast({ title: `Status set to ${next}` });
      await loadAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/auth");
  };

  const copyToken = (t: string) => {
    navigator.clipboard.writeText(t);
    toast({ title: "Token copied" });
  };

  return (
    <div className="min-h-screen bg-gradient-earth">
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground">Super Admin Dashboard</h1>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin">
              <Button variant="outline" size="sm">Expert Dashboard</Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <StatCard icon={<Users className="h-4 w-4" />} label="Farmers" value={stats.totalFarmers} />
          <StatCard icon={<MessageSquare className="h-4 w-4" />} label="AI queries" value={stats.totalQueries} />
          <StatCard icon={<MessageSquare className="h-4 w-4" />} label="Expert queries" value={stats.totalExpertQueries} />
          <StatCard icon={<BarChart3 className="h-4 w-4" />} label="Pending expert" value={stats.pendingExpertQueries} />
          <StatCard icon={<FileText className="h-4 w-4" />} label="Schemes" value={stats.totalSchemes} />
        </div>

        <Tabs defaultValue="experts">
          <TabsList>
            <TabsTrigger value="experts">Experts</TabsTrigger>
            <TabsTrigger value="schemes">Schemes</TabsTrigger>
          </TabsList>

          <TabsContent value="experts" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Invite an expert</CardTitle>
                <CardDescription>
                  Creates a single-use invite token. Share the token with the invitee so they can register
                  as an expert.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-col md:flex-row gap-2">
                  <Input
                    type="email"
                    placeholder="expert@example.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                  <Button onClick={handleInvite} disabled={inviting || !inviteEmail.trim()}>
                    {inviting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <UserPlus className="h-4 w-4 mr-1" />}
                    Create invite
                  </Button>
                </div>
                <div className="border-t pt-3">
                  <p className="text-sm font-medium mb-2">Existing invites</p>
                  {invites.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No invites yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {invites.map((inv) => (
                        <div key={inv.id} className="flex items-center justify-between gap-2 p-2 rounded-lg border border-border text-sm">
                          <div className="flex-1 min-w-0">
                            <p className="truncate font-medium">{inv.email}</p>
                            <p className="text-xs text-muted-foreground truncate">{inv.token}</p>
                          </div>
                          <Badge variant={inv.used_at ? "default" : "secondary"}>
                            {inv.used_at ? "Used" : "Open"}
                          </Badge>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyToken(inv.token)}>
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Grant expert role by user ID</CardTitle>
                <CardDescription>
                  Paste a user ID to directly grant the expert role (useful when an invite
                  has been redeemed).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-col md:flex-row gap-2">
                  <Input
                    placeholder="auth user id (uuid)"
                    value={grantUserId}
                    onChange={(e) => setGrantUserId(e.target.value)}
                  />
                  <Button onClick={handleGrant} disabled={granting || !grantUserId.trim()}>
                    {granting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
                    Grant
                  </Button>
                </div>
                <div className="border-t pt-3">
                  <p className="text-sm font-medium mb-2">Current experts</p>
                  {experts.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No experts yet.</p>
                  ) : (
                    <div className="space-y-1">
                      {experts.map((e) => (
                        <div key={e.user_id} className="flex items-center justify-between gap-2 p-2 rounded-lg border border-border text-xs">
                          <span className="truncate font-mono">{e.user_id}</span>
                          <Button variant="ghost" size="sm" onClick={() => handleRevoke(e.user_id)}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schemes" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Add a new scheme</CardTitle>
                <CardDescription>Schemes added here appear on the farmer-facing Schemes page alongside built-in ones.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Title</Label>
                    <Input value={sForm.title} onChange={(e) => setSForm({ ...sForm, title: e.target.value })} />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Input placeholder="Income Support, Organic Farming…" value={sForm.category} onChange={(e) => setSForm({ ...sForm, category: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea rows={3} value={sForm.description} onChange={(e) => setSForm({ ...sForm, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <Label>Status</Label>
                    <Select value={sForm.status} onValueChange={(v) => setSForm({ ...sForm, status: v as any })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="closing-soon">Closing soon</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Amount</Label>
                    <Input value={sForm.amount} onChange={(e) => setSForm({ ...sForm, amount: e.target.value })} />
                  </div>
                  <div>
                    <Label>Deadline</Label>
                    <Input placeholder="YYYY-MM-DD" value={sForm.deadline} onChange={(e) => setSForm({ ...sForm, deadline: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Eligibility</Label>
                    <Input value={sForm.eligibility} onChange={(e) => setSForm({ ...sForm, eligibility: e.target.value })} />
                  </div>
                  <div>
                    <Label>Provider</Label>
                    <Input value={sForm.provider} onChange={(e) => setSForm({ ...sForm, provider: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Application link</Label>
                  <Input type="url" value={sForm.application_link} onChange={(e) => setSForm({ ...sForm, application_link: e.target.value })} />
                </div>
                <Button onClick={handleCreateScheme} disabled={creatingScheme}>
                  {creatingScheme ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
                  Add scheme
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Manage existing schemes ({schemes.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                ) : schemes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No database schemes yet. Add one above.</p>
                ) : (
                  <div className="space-y-2">
                    {schemes.map((s) => (
                      <div key={s.id} className="flex items-center gap-2 p-3 rounded-lg border border-border">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{s.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{s.category} • {s.provider || "—"}</p>
                        </div>
                        <Badge variant={s.status === "active" ? "default" : "secondary"}>{s.status}</Badge>
                        <Button variant="outline" size="sm" onClick={() => handleToggleSchemeStatus(s)}>
                          {s.status === "active" ? "Close" : "Reopen"}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteScheme(s.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) => (
  <Card>
    <CardContent className="p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
    </CardContent>
  </Card>
);

export default SuperAdminDashboard;
