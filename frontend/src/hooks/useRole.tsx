import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";

export type AppRole = "super_admin" | "expert" | "farmer";

export const useRoles = () => {
  const { user, loading: authLoading } = useAuth();
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !user.role) {
      setRoles([]);
      setLoading(false);
      return;
    }
    // Set the role directly from user object (single role per user)
    setRoles([user.role as AppRole]);
    setLoading(false);
  }, [user, authLoading]);

  return {
    roles,
    loading: loading || authLoading,
    isSuperAdmin: roles.includes("super_admin"),
    isExpert: roles.includes("expert") || roles.includes("super_admin"),
    isFarmer: roles.includes("farmer"),
  };
};
