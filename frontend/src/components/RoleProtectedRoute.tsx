import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoles, AppRole } from "@/hooks/useRole";

interface Props {
  children: React.ReactNode;
  requireRole: AppRole | AppRole[];
  redirectTo?: string;
}

const RoleProtectedRoute = ({ children, requireRole, redirectTo = "/auth" }: Props) => {
  const { user, loading: authLoading } = useAuth();
  const { roles, loading } = useRoles();

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-earth flex items-center justify-center">
        <div className="text-center text-muted-foreground">Checking permissions…</div>
      </div>
    );
  }

  if (!user) return <Navigate to={redirectTo} replace />;

  const required = Array.isArray(requireRole) ? requireRole : [requireRole];
  const ok = required.some((r) => roles.includes(r));
  if (!ok) {
    return (
      <div className="min-h-screen bg-gradient-earth flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-2xl font-bold text-foreground">Access denied</h1>
          <p className="text-muted-foreground">
            You don't have permission to view this page. Contact the platform super admin if you
            believe this is a mistake.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default RoleProtectedRoute;
