import api from "../lib/axios";

export const fetchMyFarmerQueries = async () => {
  const res = await api.get('/queries');
  if (!res.data.success) throw new Error(res.data.error || 'Failed to fetch queries');
  return res.data.data;
};

export const createFarmerQuery = async (queryData: any) => {
  const res = await api.post('/queries', queryData);
  if (!res.data.success) throw new Error(res.data.error || 'Failed to create query');
  return res.data.data;
};

export const updateFarmerQuery = async (id: string, updateData: any) => {
  const res = await api.put(`/queries/${id}`, updateData);
  if (!res.data.success) throw new Error(res.data.error || 'Failed to update query');
  return res.data.data;
};

export const uploadQueryImage = async (file: File) => {
  const formData = new FormData();
  formData.append('image', file);
  const res = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  if (!res.data.success) throw new Error(res.data.message || 'Failed to upload image');
  return res.data.url;
};
