import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { analyticsApi } from '../services/api/analytics';
import { 
  Metric,
  Dashboard,
  Alert,
  AnalyticsEvent as Event,
  AnalyticsSession as Session,
  CreateMetricRequest,
  UpdateMetricRequest,
  CreateDashboardRequest,
  UpdateDashboardRequest,
  CreateAlertRequest,
  UpdateAlertRequest,
} from '../shared/types/analytics.types';

// Metrics Hooks
export const useMetrics = (params?: {
  search?: string;
  page?: number;
  page_size?: number;
}) => {
  return useQuery({
    queryKey: ['metrics', params],
    queryFn: () => analyticsApi.getMetrics(params),
  });
};

export const useCreateMetric = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMetricRequest) => analyticsApi.createMetric(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['metrics'] }),
  });
};

export const useUpdateMetric = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMetricRequest }) =>
      analyticsApi.updateMetric(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['metrics'] }),
  });
};

// Dashboards Hooks
export const useDashboards = (params?: { search?: string; page?: number; page_size?: number }) => {
  return useQuery({
    queryKey: ['dashboards', params],
    queryFn: () => analyticsApi.getDashboards(params),
  });
};

export const useCreateDashboard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDashboardRequest) => analyticsApi.createDashboard(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboards'] }),
  });
};

// Alerts Hooks
export const useAlerts = (params?: { search?: string; page?: number; page_size?: number }) => {
  return useQuery({
    queryKey: ['alerts', params],
    queryFn: () => analyticsApi.getAlerts(params),
  });
};

export const useCreateAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAlertRequest) => analyticsApi.createAlert(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  });
};

// Events & Sessions
export const useEvents = (params?: { search?: string; page?: number; page_size?: number }) => {
  return useQuery({
    queryKey: ['events', params],
    queryFn: () => analyticsApi.getEvents(params),
  });
};

export const useSessions = (params?: { search?: string; page?: number; page_size?: number }) => {
  return useQuery({
    queryKey: ['sessions', params],
    queryFn: () => analyticsApi.getSessions(params),
  });
};

export const useTrackEvent = () => {
  return useMutation({
    mutationFn: (data: { event_type: string; properties?: Record<string, any> }) =>
      analyticsApi.trackEvent(data),
  });
};

export const useAnalyticsStats = () => {
  return useQuery({
    queryKey: ['analytics-stats'],
    queryFn: () => analyticsApi.getStats(),
  });
};
