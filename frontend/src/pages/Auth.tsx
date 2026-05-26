import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import { useGoogleLogin } from '@react-oauth/google';
import { Mail, Lock, UserPlus, LogIn, Sprout, Loader2, ArrowLeft } from "lucide-react";

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { login } = useAuth();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { email, password, role: 'farmer' });
      if (res.data.success) {
        toast({ title: "Account created", description: "Successfully registered!" });
        login(res.data.data.token, res.data.data);
        navigate("/registration");
      }
    } catch (err: any) {
      toast({ title: "Sign up failed", description: err.response?.data?.error || err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const user = res.data.data;
        login(user.token, user);
        if (user.role === 'super_admin') navigate("/super-admin");
        else if (user.role === 'expert') navigate("/admin");
        else navigate("/dashboard");
      }
    } catch (err: any) {
      toast({ title: "Sign in failed", description: err.response?.data?.error || err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  const handleGoogleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const res = await api.post('/auth/google', { token:  tokenResponse.access_token });
        if (res.data.success) {
          const user = res.data.data;
          login(user.token, user);
          toast({ title: "Success", description: "Logged in with Google successfully!" });
          if (user.isNewUser) {
             navigate("/registration");
          } else {
             if (user.role === 'super_admin') navigate("/super-admin");
             else if (user.role === 'expert') navigate("/admin");
             else navigate("/main_profile");
          }
        }
      } catch (error: any) {
         toast({ title: "Google Sign-In failed", description: error.response?.data?.error || error.message, variant: "destructive" });
      }
      setLoading(false);
    },
    onError: errorResponse => {
      console.error(errorResponse);
      toast({ title: "Google Sign-In Error", description: "An error occurred during Google authentication.", variant: "destructive" });
    }
  });

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: resetEmail });
      if (res.data.success) {
        setResetSent(true);
        toast({ title: "Reset link sent", description: "Check your email for instructions." });
      }
    } catch (err: any) {
      toast({ title: "Request failed", description: err.response?.data?.error || err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-gradient-earth p-4 lg:p-6 flex items-center justify-center">
        <Card className="w-full max-w-md shadow-warm">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center">
              <Sprout className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">{t("auth.resetPassword")}</CardTitle>
            <CardDescription>{t("auth.enterNewPassword")}</CardDescription>
          </CardHeader>
          <CardContent>
            {resetSent ? (
              <div className="text-center space-y-4">
                <Mail className="h-12 w-12 mx-auto text-primary" />
                <p className="text-sm text-muted-foreground">{t("auth.resetEmailSent")}</p>
                <Button variant="outline" className="w-full" onClick={() => { setShowForgotPassword(false); setResetSent(false); }}>
                  <ArrowLeft className="h-4 w-4 mr-2" />{t("auth.backToSignIn")}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <Label htmlFor="reset-email">{t("auth.email")}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="reset-email" type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder={t("auth.emailPlaceholder")} className="pl-10" required />
                  </div>
                </div>
                <Button type="submit" variant="farmer" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mail className="h-4 w-4 mr-2" />}
                  {loading ? t("common.loading") : t("auth.sendResetLink")}
                </Button>
                <Button type="button" variant="ghost" className="w-full" onClick={() => setShowForgotPassword(false)}>
                  <ArrowLeft className="h-4 w-4 mr-2" />{t("auth.backToSignIn")}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-earth p-4 lg:p-6 flex items-center justify-center">
      <Card className="w-full max-w-md shadow-warm">
        <CardHeader className="text-center">
          <img src="/favicon.png" alt="Krisharthi" className="h-24 w-auto sm:h-28 mx-auto mb-2" />
          <CardDescription>{t("app.tagline")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">{t("auth.signIn")}</TabsTrigger>
              <TabsTrigger value="signup">{t("auth.signUp")}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <Label htmlFor="signin-email">{t("auth.email")}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="signin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("auth.emailPlaceholder")} className="pl-10" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signin-password">{t("auth.password")}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="signin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("auth.enterPassword")} className="pl-10" required />
                  </div>
                  <button type="button" onClick={() => setShowForgotPassword(true)} className="text-xs text-primary hover:underline mt-1.5 block">
                    {t("auth.forgotPassword")}
                  </button>
                </div>
                <Button type="submit" variant="farmer" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LogIn className="h-4 w-4 mr-2" />}
                  {loading ? t("auth.signingIn") : t("auth.signIn")}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <Label htmlFor="signup-email">{t("auth.email")}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("auth.emailPlaceholder")} className="pl-10" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signup-password">{t("auth.password")}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("auth.createPassword")} className="pl-10" required minLength={6} />
                  </div>
                </div>
                <Button type="submit" variant="farmer" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <UserPlus className="h-4 w-4 mr-2" />}
                  {loading ? t("auth.creatingAccount") : t("auth.signUp")}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
          
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">{t("auth.orContinueWith")}</span>
              </div>
            </div>
            <Button variant="outline" onClick={() => handleGoogleSignIn()} className="w-full mt-4" disabled={loading}>
              <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {t("auth.continueGoogle")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
