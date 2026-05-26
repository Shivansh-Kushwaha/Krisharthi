import api from "@/lib/axios";

export interface DbScheme {
  id: string;
  _id?: string;
  title: string;
  description: string;
  category: string;
  status: "active" | "closing-soon" | "closed" | "closing_soon";
  amount: string | null;
  eligibility: string | null;
  deadline: string | null;
  provider: string | null;
  application_link: string | null;
  youtube_link: string | null;
  created_at?: string;
  updated_at?: string;
}

export const listSchemes = async (): Promise<DbScheme[]> => {
  const res = await api.get('/schemes');
  if (res.data.success) {
    return res.data.data.map((s: any) => ({ ...s, id: s._id || s.id }));
  }
  return [];
};

export const createScheme = async (input: Omit<DbScheme, "id" | "created_at" | "updated_at">): Promise<DbScheme> => {
  const res = await api.post('/schemes', input);
  if (res.data.success) {
    return { ...res.data.data, id: res.data.data._id || res.data.data.id };
  }
  throw new Error(res.data.error || "Failed to create scheme");
};

export const updateScheme = async (id: string, patch: Partial<DbScheme>): Promise<DbScheme> => {
  const res = await api.put(`/schemes/${id}`, patch);
  if (res.data.success) {
    return { ...res.data.data, id: res.data.data._id || res.data.data.id };
  }
  throw new Error(res.data.error || "Failed to update scheme");
};

export const deleteScheme = async (id: string): Promise<void> => {
  const res = await api.delete(`/schemes/${id}`);
  if (!res.data.success) {
    throw new Error(res.data.error || "Failed to delete scheme");
  }
};
