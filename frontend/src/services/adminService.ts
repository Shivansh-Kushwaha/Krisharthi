import api from "../lib/axios";

export interface ExpertInvite {
  id: string;
  token: string;
  email: string;
  invited_by: string;
  used_by: string | null;
  used_at: string | null;
  expires_at: string;
  created_at: string;
}

export const createExpertInvite = async (email: string) => {
  const res = await api.post('/admin/invites', { email });
  if (!res.data.success) throw new Error(res.data.message || "Failed to create invite");
  
  const data = res.data.data;
  return { ...data, id: data._id || data.id } as ExpertInvite;
};

export const listInvites = async () => {
  const res = await api.get('/admin/invites');
  if (!res.data.success) throw new Error(res.data.message || "Failed to fetch invites");
  
  return res.data.data.map((i: any) => ({ ...i, id: i._id || i.id })) as ExpertInvite[];
};

export const redeemInvite = async (token: string) => {
  const res = await api.post('/admin/invites/redeem', { token });
  if (!res.data.success) throw new Error(res.data.message || "Failed to redeem invite");
  
  const data = res.data.data;
  return { ...data, id: data._id || data.id } as ExpertInvite;
};

export const getPlatformStats = async () => {
  const res = await api.get('/admin/stats');
  if (!res.data.success) throw new Error(res.data.message || "Failed to fetch stats");
  
  return res.data.data;
};

export const grantExpertRole = async (userEmail: string) => {
  throw new Error("Use grantExpertRoleById instead");
};

export const grantExpertRoleById = async (userId: string) => {
  const res = await api.post('/admin/roles/expert/grant', { userId });
  if (!res.data.success) throw new Error(res.data.message || "Failed to grant role");
  
  return res.data.data;
};

export const revokeExpertRoleById = async (userId: string) => {
  const res = await api.post('/admin/roles/expert/revoke', { userId });
  if (!res.data.success) throw new Error(res.data.message || "Failed to revoke role");
  
  return res.data.data;
};

export const listExperts = async () => {
  const res = await api.get('/admin/experts');
  if (!res.data.success) throw new Error(res.data.message || "Failed to fetch experts");
  
  return res.data.data.map((e: any) => ({ ...e, id: e.user_id || e.id })) as { user_id: string; created_at: string }[];
};
