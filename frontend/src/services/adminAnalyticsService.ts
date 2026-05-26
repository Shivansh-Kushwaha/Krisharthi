export interface PestAnalysis {
  pestName: string;
  detectionCount: number;
  lastWeekChangePercent: number;
}

export interface QueryDistribution {
  category: string;
  count: number;
  percentage: number;
}

export interface SchemeInterest {
  districtName: string;
  interactionCount: number;
}

export interface DistrictEngagement {
  districtName: string;
  activeUsers: number;
  queryVolume: number;
  alertSubscriptionRate: number;
  engagementLevel: "High" | "Medium" | "Low";
}

import api from "@/lib/axios";

export const fetchPestAnalysis = async (): Promise<PestAnalysis[]> => {
  try {
    const res = await api.get('/admin/stats/pest');
    return res.data?.data || [];
  } catch {
    return [];
  }
};

export const fetchQueryDistribution = async (): Promise<QueryDistribution[]> => {
  try {
    const res = await api.get('/admin/stats/queries');
    return res.data?.data || [];
  } catch {
    return [];
  }
};

export const fetchSchemeInterest = async (): Promise<SchemeInterest[]> => {
  try {
    const res = await api.get('/admin/stats/schemes');
    return res.data?.data || [];
  } catch {
    return [];
  }
};

export const fetchDistrictEngagement = async (): Promise<DistrictEngagement[]> => {
  try {
    const res = await api.get('/admin/stats/districts');
    return res.data?.data || [];
  } catch {
    return [];
  }
};
