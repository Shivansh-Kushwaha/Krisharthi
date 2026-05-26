import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { LanguageProvider } from "./hooks/useLanguage";
import { ThemeProvider } from "./hooks/useTheme";
import { GoogleOAuthProvider } from '@react-oauth/google';
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Registration from "./pages/Registration";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Queries from "./pages/Queries";
import Schemes from "./pages/Schemes";
import Profile from "./pages/Profile";
import Alerts from "./pages/Alerts";
import Weather from "./pages/Weather";
import Market from "./pages/Market";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";
import ExpertDashboard from "./pages/ExpertDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import CropRecommendation from "./pages/CropRecommendation";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-gradient-earth flex items-center justify-center">
      <div className="text-center">Loading...</div>
    </div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-gradient-earth flex items-center justify-center">
      <div className="text-center">Loading...</div>
    </div>;
  }

  if (user) {
    if (user.role === 'super_admin') return <Navigate to="/super-admin" replace />;
    if (user.role === 'expert') return <Navigate to="/admin" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "PLACEHOLDER_CLIENT_ID";

const App = () => (
  <GoogleOAuthProvider clientId={googleClientId}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <LanguageProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
                  <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/registration" element={<PublicRoute><Registration /></PublicRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
                  <Route path="/alerts" element={<ProtectedRoute><Layout><Alerts /></Layout></ProtectedRoute>} />
                  <Route path="/queries" element={<ProtectedRoute><Layout><Queries /></Layout></ProtectedRoute>} />
                  <Route path="/schemes" element={<ProtectedRoute><Layout><Schemes /></Layout></ProtectedRoute>} />
                  <Route path="/weather" element={<ProtectedRoute><Layout><Weather /></Layout></ProtectedRoute>} />
                  <Route path="/recommendation" element={<ProtectedRoute><Layout><CropRecommendation /></Layout></ProtectedRoute>} />
                  <Route path="/market" element={<ProtectedRoute><Layout><Market /></Layout></ProtectedRoute>} />
                  <Route path="/analytics" element={<ProtectedRoute><Layout><Analytics /></Layout></ProtectedRoute>} />
                  <Route path="/admin" element={<RoleProtectedRoute requireRole={["expert", "super_admin"]} redirectTo="/auth"><ExpertDashboard /></RoleProtectedRoute>} />
                  <Route path="/super-admin" element={<RoleProtectedRoute requireRole="super_admin" redirectTo="/auth"><SuperAdminDashboard /></RoleProtectedRoute>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </LanguageProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  </GoogleOAuthProvider>
);

export default App;
