import api from "../lib/axios";

export interface ExpertQuery {
  id: string;
  user_id: string;
  conversation_id: string | null;
  question: string;
  ai_answer: string | null;
  expert_answer: string | null;
  status: "pending" | "answered";
  answered_by: string | null;
  answered_at: string | null;
  created_at: string;
  updated_at: string;
}

export const askExpert = async (params: {
  question: string;
  aiAnswer: string;
  conversationId?: string | null;
}) => {
  const res = await api.post('/expert/ask', {
    question: params.question,
    aiAnswer: params.aiAnswer,
    conversationId: params.conversationId ?? null
  });
  
  if (!res.data.success) throw new Error(res.data.message || 'Error creating query');
  
  const data = res.data.data;
  return { ...data, id: data._id || data.id } as ExpertQuery;
};

export const getMyExpertQueries = async () => {
  const res = await api.get('/expert/my-queries');
  if (!res.data.success) throw new Error(res.data.message || 'Error fetching queries');
  
  return res.data.data.map((q: any) => ({ ...q, id: q._id || q.id })) as ExpertQuery[];
};

export const countMyPending = async () => {
  const res = await api.get('/expert/my-pending-count');
  if (!res.data.success) throw new Error(res.data.message || 'Error counting queries');
  
  return res.data.data as number;
};

export const listAllExpertQueries = async (statusFilter?: "pending" | "answered") => {
  const url = statusFilter ? `/expert/all?status=${statusFilter}` : '/expert/all';
  const res = await api.get(url);
  
  if (!res.data.success) throw new Error(res.data.message || 'Error fetching queries');
  
  return res.data.data.map((q: any) => ({ ...q, id: q._id || q.id })) as ExpertQuery[];
};

export const answerExpertQuery = async (id: string, answer: string) => {
  const res = await api.put(`/expert/${id}/answer`, { answer });
  
  if (!res.data.success) throw new Error(res.data.message || 'Error answering query');
  
  const data = res.data.data;
  return { ...data, id: data._id || data.id } as ExpertQuery;
};
