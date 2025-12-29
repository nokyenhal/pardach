import { apiClient } from './client';

export interface Notification {
  id: string;
  user: string;
  event: string;
  event_display: string;
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  created_at: string;
  time_ago: string;
}

export interface NotificationTemplate {
  id: string;
  event: string;
  subject: string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPreference {
  id: string;
  user: string;
  channels: string[];
  webhook_url: string;
  muted_events: string[];
  created_at: string;
  updated_at: string;
}

export interface Device {
  id: string;
  user: string;
  platform: 'android' | 'ios';
  token: string;
  brand: string;
  model: string;
  os_version: string;
  is_active: boolean;
  created_at: string;
  last_seen_at: string;
}

export interface MessengerEndpoint {
  id: string;
  user: string;
  platform: 'telegram' | 'whatsapp' | 'rubika' | 'bale' | 'eitaa' | 'gap' | 'soroush';
  chat_id: string;
  meta: Record<string, any>;
  is_active: boolean;
  created_at: string;
}

export interface DeliveryAttempt {
  id: string;
  notification: string;
  channel: 'inapp' | 'sms' | 'push' | 'messenger' | 'webhook' | 'email';
  status: 'pending' | 'ok' | 'fail';
  provider: string;
  response_code: string;
  response_body: string;
  created_at: string;
}

// Notifications API
export const notificationsApi = {
  // Notifications
  getNotifications: (params?: {
    page?: number;
    page_size?: number;
    is_read?: boolean;
    event?: string;
    search?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: Notification[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/notifications/notifications/?${queryParams.toString()}`);
  },

  getNotification: (id: string) => {
    return apiClient.get<Notification>(`/notifications/notifications/${id}/`);
  },

  markAsRead: (id: string) => {
    return apiClient.post(`/notifications/notifications/${id}/mark-read/`);
  },

  markAllAsRead: () => {
    return apiClient.post('/notifications/notifications/mark-all-read/');
  },

  getUnreadCount: () => {
    return apiClient.get<{ count: number }>('/notifications/notifications/unread-count/');
  },

  getRecent: (limit: number = 10) => {
    return apiClient.get<Notification[]>(`/notifications/notifications/recent/?limit=${limit}`);
  },

  getByEvent: (event: string) => {
    return apiClient.get<Notification[]>(`/notifications/notifications/by-event/?event=${event}`);
  },

  // sendTestNotification تعریف ساده حذف شد؛ از نسخه کامل پایین استفاده شود

  deleteNotification: (id: string) => {
    return apiClient.delete(`/notifications/notifications/${id}/`);
  },

  // Notification Templates (Admin)
  getTemplates: () => {
    return apiClient.get<NotificationTemplate[]>('/notifications/templates/');
  },

  getTemplate: (id: string) => {
    return apiClient.get<NotificationTemplate>(`/notifications/templates/${id}/`);
  },

  createTemplate: (templateData: Omit<NotificationTemplate, 'id' | 'created_at' | 'updated_at'>) => {
    return apiClient.post<NotificationTemplate>('/notifications/templates/', templateData);
  },

  updateTemplate: (id: string, templateData: Partial<NotificationTemplate>) => {
    return apiClient.patch<NotificationTemplate>(`/notifications/templates/${id}/`, templateData);
  },

  deleteTemplate: (id: string) => {
    return apiClient.delete(`/notifications/templates/${id}/`);
  },

  // User Preferences
  getPreferences: () => {
    return apiClient.get<UserPreference>('/notifications/preferences/');
  },

  updatePreferences: (preferences: Partial<UserPreference>) => {
    return apiClient.patch<UserPreference>('/notifications/preferences/', preferences);
  },

  // Device Management
  getDevices: () => {
    return apiClient.get<Device[]>('/notifications/devices/');
  },

  registerDevice: (deviceData: Omit<Device, 'id' | 'created_at' | 'last_seen_at'>) => {
    return apiClient.post<Device>('/notifications/devices/', deviceData);
  },

  updateDevice: (id: string, deviceData: Partial<Device>) => {
    return apiClient.patch<Device>(`/notifications/devices/${id}/`, deviceData);
  },

  deleteDevice: (id: string) => {
    return apiClient.delete(`/notifications/devices/${id}/`);
  },

  // Messenger Endpoints
  getMessengerEndpoints: () => {
    return apiClient.get<MessengerEndpoint[]>('/notifications/messenger-endpoints/');
  },

  createMessengerEndpoint: (endpointData: Omit<MessengerEndpoint, 'id' | 'created_at'>) => {
    return apiClient.post<MessengerEndpoint>('/notifications/messenger-endpoints/', endpointData);
  },

  updateMessengerEndpoint: (id: string, endpointData: Partial<MessengerEndpoint>) => {
    return apiClient.patch<MessengerEndpoint>(`/notifications/messenger-endpoints/${id}/`, endpointData);
  },

  deleteMessengerEndpoint: (id: string) => {
    return apiClient.delete(`/notifications/messenger-endpoints/${id}/`);
  },

  // Delivery Attempts (Admin)
  getDeliveryAttempts: (params?: {
    notification?: string;
    channel?: string;
    status?: string;
    provider?: string;
    page?: number;
    page_size?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: DeliveryAttempt[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/notifications/delivery-attempts/?${queryParams.toString()}`);
  },

  // Test Notifications (Admin)
  sendTestNotification: (data: {
    user: string;
    event: string;
    channels: string[];
    title: string;
    message: string;
  }) => {
    return apiClient.post('/notifications/send-test/', data);
  },
};