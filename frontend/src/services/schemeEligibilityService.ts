import api from "@/lib/axios";

export interface EligibilityInput {
  state: string;
  district: string;
  landSize: number;
  cropType: string;
  farmerCategory: string;
}

export interface EligibleScheme {
  id: number;
  name: string;
  description: string;
  eligibilityReason: string;
  amount: string;
}

export const checkEligibility = async (input: EligibilityInput): Promise<EligibleScheme[]> => {
  try {
    const res = await api.post('/schemes/check-eligibility', input);
    if (res.data.success) {
      return res.data.data;
    }
    return [];
  } catch (error) {
    console.error("Error checking eligibility:", error);
    return [];
  }
};
