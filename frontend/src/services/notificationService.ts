// Notification service stubs for WhatsApp and SMS integration

export interface NotificationPreferences {
  whatsapp_enabled: boolean;
  sms_enabled: boolean;
  whatsapp_number?: string;
  sms_number?: string;
}

export interface NotificationLog {
  id: string;
  type: "whatsapp" | "sms";
  message: string;
  status: "sent" | "pending" | "failed";
  timestamp: string;
}

// Stub: Send WhatsApp notification
export const sendWhatsAppNotification = async (
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; status: string }> => {
  console.log(`[STUB] Sending WhatsApp to ${phoneNumber}: ${message}`);
  await new Promise((r) => setTimeout(r, 500));
  return { success: true, status: "sent" };
};

// Stub: Send SMS notification
export const sendSmsNotification = async (
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; status: string }> => {
  console.log(`[STUB] Sending SMS to ${phoneNumber}: ${message}`);
  await new Promise((r) => setTimeout(r, 500));
  return { success: true, status: "sent" };
};

import api from "@/lib/axios";

// Mock notification history
export const getNotificationHistory = async (): Promise<NotificationLog[]> => {
  try {
    const res = await api.get('/alerts/history');
    if (res.data.success) {
      return res.data.data || [];
    }
    return [];
  } catch {
    return [];
  }
};
