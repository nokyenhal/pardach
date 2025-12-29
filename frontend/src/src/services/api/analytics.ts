import { apiClient } from './client';
import {
  Metric,
  MetricValue,
  Dashboard,
  Widget,
  Alert,
  AlertTrigger,
  AnalyticsEvent,
  AnalyticsSession,
  AnalyticsFilters,
  CreateMetricRequest,
  UpdateMetricRequest,
  CreateDashboardRequest,
  UpdateDashboardRequest,
  CreateWidgetRequest,
  UpdateWidgetRequest,
  CreateAlertRequest,
  UpdateAlertRequest,
  AnalyticsStats,
  ChartData,
  MetricData,
} from '../../shared/types/analytics.types';

// Analytics API
export const analyticsApi = {
  // Metrics Management
  getMetrics: (params?: {
    page?: number;
    page_size?: number;
    metric_type?: string;
    is_active?: boolean;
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
      results: Metric[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/metrics/?${queryParams.toString()}`);
  },

  getMetric: (id: string) => {
    return apiClient.get<Metric>(`/analytics/metrics/${id}/`);
  },

  createMetric: (data: CreateMetricRequest) => {
    return apiClient.post<Metric>('/analytics/metrics/', data);
  },

  updateMetric: (id: string, data: UpdateMetricRequest) => {
    return apiClient.patch<Metric>(`/analytics/metrics/${id}/`, data);
  },

  deleteMetric: (id: string) => {
    return apiClient.delete(`/analytics/metrics/${id}/`);
  },

  // Metric Values
  getMetricValues: (metricId: string, params?: {
    date_from?: string;
    date_to?: string;
    labels?: string;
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
      results: MetricValue[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/metrics/${metricId}/values/?${queryParams.toString()}`);
  },

  recordMetricValue: (metricId: string, data: {
    value: number;
    labels?: Record<string, string>;
  }) => {
    return apiClient.post<MetricValue>(`/analytics/metrics/${metricId}/values/`, data);
  },

  // Dashboards Management
  getDashboards: (params?: {
    page?: number;
    page_size?: number;
    is_public?: boolean;
    is_active?: boolean;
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
      results: Dashboard[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/dashboards/?${queryParams.toString()}`);
  },

  getDashboard: (id: string) => {
    return apiClient.get<Dashboard>(`/analytics/dashboards/${id}/`);
  },

  createDashboard: (data: CreateDashboardRequest) => {
    return apiClient.post<Dashboard>('/analytics/dashboards/', data);
  },

  updateDashboard: (id: string, data: UpdateDashboardRequest) => {
    return apiClient.patch<Dashboard>(`/analytics/dashboards/${id}/`, data);
  },

  deleteDashboard: (id: string) => {
    return apiClient.delete(`/analytics/dashboards/${id}/`);
  },

  // Widgets Management
  getWidgets: (dashboardId: string, params?: {
    page?: number;
    page_size?: number;
    widget_type?: string;
    is_active?: boolean;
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
      results: Widget[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/dashboards/${dashboardId}/widgets/?${queryParams.toString()}`);
  },

  getWidget: (id: string) => {
    return apiClient.get<Widget>(`/analytics/widgets/${id}/`);
  },

  createWidget: (data: CreateWidgetRequest) => {
    return apiClient.post<Widget>('/analytics/widgets/', data);
  },

  updateWidget: (id: string, data: UpdateWidgetRequest) => {
    return apiClient.patch<Widget>(`/analytics/widgets/${id}/`, data);
  },

  deleteWidget: (id: string) => {
    return apiClient.delete(`/analytics/widgets/${id}/`);
  },

  // Widget Data
  getWidgetData: (widgetId: string, params?: {
    date_from?: string;
    date_to?: string;
    refresh?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<ChartData | MetricData>(`/analytics/widgets/${widgetId}/data/?${queryParams.toString()}`);
  },

  // Alerts Management
  getAlerts: (params?: {
    page?: number;
    page_size?: number;
    metric?: string;
    is_active?: boolean;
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
      results: Alert[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/alerts/?${queryParams.toString()}`);
  },

  getAlert: (id: string) => {
    return apiClient.get<Alert>(`/analytics/alerts/${id}/`);
  },

  createAlert: (data: CreateAlertRequest) => {
    return apiClient.post<Alert>('/analytics/alerts/', data);
  },

  updateAlert: (id: string, data: UpdateAlertRequest) => {
    return apiClient.patch<Alert>(`/analytics/alerts/${id}/`, data);
  },

  deleteAlert: (id: string) => {
    return apiClient.delete(`/analytics/alerts/${id}/`);
  },

  // Alert Triggers
  getAlertTriggers: (alertId: string, params?: {
    page?: number;
    page_size?: number;
    is_resolved?: boolean;
    date_from?: string;
    date_to?: string;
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
      results: AlertTrigger[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/alerts/${alertId}/triggers/?${queryParams.toString()}`);
  },

  resolveAlertTrigger: (triggerId: string) => {
    return apiClient.post(`/analytics/alert-triggers/${triggerId}/resolve/`);
  },

  // Analytics Events
  getEvents: (filters?: AnalyticsFilters) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: AnalyticsEvent[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/events/?${queryParams.toString()}`);
  },

  trackEvent: (data: {
    event_type: string;
    properties?: Record<string, any>;
    user_id?: string;
    session_id?: string;
  }) => {
    return apiClient.post<AnalyticsEvent>('/analytics/events/', data);
  },

  // Analytics Sessions
  getSessions: (filters?: AnalyticsFilters) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: AnalyticsSession[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/analytics/sessions/?${queryParams.toString()}`);
  },

  getSession: (id: string) => {
    return apiClient.get<AnalyticsSession>(`/analytics/sessions/${id}/`);
  },

  startSession: (data: {
    user_id?: string;
    session_id?: string;
  }) => {
    return apiClient.post<AnalyticsSession>('/analytics/sessions/', data);
  },

  endSession: (sessionId: string) => {
    return apiClient.post(`/analytics/sessions/${sessionId}/end/`);
  },

  // Analytics Statistics
  getStats: (params?: {
    date_from?: string;
    date_to?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<AnalyticsStats>(`/analytics/stats/?${queryParams.toString()}`);
  },

  // Dashboard Data
  getDashboardData: (dashboardId: string, params?: {
    date_from?: string;
    date_to?: string;
    refresh?: boolean;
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
      dashboard: Dashboard;
      widgets: Widget[];
      data: Record<string, ChartData | MetricData>;
    }>(`/analytics/dashboards/${dashboardId}/data/?${queryParams.toString()}`);
  },

  // Export Data
  exportData: (params: {
    format: 'csv' | 'json' | 'xlsx';
    metric?: string;
    dashboard?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });
    return apiClient.get(`/analytics/export/?${queryParams.toString()}`, {
      responseType: 'blob',
    });
  },

  // Real-time Analytics
  subscribeToMetric: (metricId: string, callback: (data: MetricValue) => void) => {
    // WebSocket implementation would go here
    // For now, we'll use polling
    const interval = setInterval(async () => {
      try {
        const response = await analyticsApi.getMetricValues(metricId, {
          page_size: 1,
        });
        if (response.data.results.length > 0) {
          callback(response.data.results[0]);
        }
      } catch (error) {
        console.error('Error fetching metric data:', error);
      }
    }, 5000);

    return () => clearInterval(interval);
  },

  subscribeToDashboard: (dashboardId: string, callback: (data: any) => void) => {
    // WebSocket implementation would go here
    const interval = setInterval(async () => {
      try {
        const response = await analyticsApi.getDashboardData(dashboardId, {
          refresh: true,
        });
        callback(response.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    }, 10000);

    return () => clearInterval(interval);
  },
};

export default analyticsApi;