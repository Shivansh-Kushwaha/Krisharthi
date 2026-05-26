import api from "@/lib/axios";

export const sendPasswordResetEmail = async (email: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // const res = await api.post('/auth/reset-password', { email });
    // return { success: true };
    return { success: false, error: "Password reset not implemented on custom backend yet." };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const updatePassword = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // const res = await api.put('/profile/password', { password: newPassword });
    // return { success: true };
    return { success: false, error: "Password update not implemented on custom backend yet." };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
