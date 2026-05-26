import api from "@/lib/axios";

export interface DiagnosisResult {
  diseaseName: string;
  confidence: number;
  treatment: string;
  prevention: string;
}

export const diagnoseCropImage = async (imageFile: File): Promise<DiagnosisResult> => {
  const formData = new FormData();
  formData.append('image', imageFile);
  const res = await api.post('/ml/diagnose', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  if (res.data.success) {
    return {
      diseaseName: res.data.data.diseaseName || "Unknown",
      confidence: res.data.data.confidence || 0,
      treatment: res.data.data.treatment || "Consulting local expert recommended",
      prevention: res.data.data.prevention || "Standard crop hygiene recommended"
    };
  }
  throw new Error("Diagnosis failed");
};
