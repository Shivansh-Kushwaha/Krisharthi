import api from "@/lib/axios";

export interface ChatMessage {
  question: string;
  answer: string;
  timestamp: string;
}

export interface AdvisorResponse {
  query: string;
  answer: string;
  language: "hindi" | "english";
  timestamp: string;
  conversationId: string;
}

export const askAdvisor = async (
  query: string,
  conversationId?: string,
  history?: ChatMessage[]
): Promise<AdvisorResponse> => {
  const res = await api.post("/ml/advisor", { query, conversationId, history });
  
  if (res.data.success) {
    return res.data.data as AdvisorResponse;
  }
  
  throw new Error(res.data.error || "Failed to get AI response");
};
