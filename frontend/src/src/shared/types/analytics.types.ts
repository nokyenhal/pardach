// Analytics Types - Complete implementation matching backend models

export interface Metric {
  id: string;
  name: string;
  description?: string;
  metric_type: 'counter' | 'gauge' | 'histogram' | 'summary';
  unit?: string;
  labels: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name: string;
}

export interface MetricValue {
  id: string;
  metric: string;
  value: number;
  labels: Record<string, string>;
  timestamp: string;
  metric_name: string;
}

export interface Dashboard {
  id: string;
  name: string;
  description?: string;
  layout: Record<string, any>;
  is_public: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name: string;
  widgets_count: number;
}

export interface Widget {
  id: string;
  dashboard: string;
  title: string;
  widget_type: 'chart' | 'table' | 'metric' | 'text';
  config: Record<string, any>;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
  dashboard_name: string;
}

export interface Alert {
  id: string;
  name: string;
  description?: string;
  metric: string;
  condition: 'gt' | 'gte' | 'lt' | 'lte' | 'eq' | 'ne';
  threshold: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name: string;
  metric_name: string;
  triggers_count: number;
}

export interface AlertTrigger {
  id: string;
  alert: string;
  triggered_at: string;
  value: number;
  threshold: number;
  is_resolved: boolean;
  resolved_at?: string;
  alert_name: string;
}

export interface AnalyticsEvent {
  id: string;
  event_type: string;
  properties: Record<string, any>;
  user_id?: string;
  session_id?: string;
  timestamp: string;
  user_name?: string;
}

export interface AnalyticsSession {
  id: string;
  user_id?: string;
  session_id: string;
  started_at: string;
  ended_at?: string;
  duration?: number;
  page_views: number;
  events_count: number;
  user_name?: string;
}

export interface AnalyticsFilters {
  metric?: string;
  dashboard?: string;
  widget?: string;
  alert?: string;
  event_type?: string;
  user_id?: string;
  session_id?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}

export interface CreateMetricRequest {
  name: string;
  description?: string;
  metric_type: string;
  unit?: string;
  labels: string[];
}

export interface UpdateMetricRequest {
  name?: string;
  description?: string;
  metric_type?: string;
  unit?: string;
  labels?: string[];
  is_active?: boolean;
}

export interface CreateDashboardRequest {
  name: string;
  description?: string;
  layout: Record<string, any>;
  is_public?: boolean;
}

export interface UpdateDashboardRequest {
  name?: string;
  description?: string;
  layout?: Record<string, any>;
  is_public?: boolean;
  is_active?: boolean;
}

export interface CreateWidgetRequest {
  dashboard: string;
  title: string;
  widget_type: string;
  config: Record<string, any>;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface UpdateWidgetRequest {
  title?: string;
  widget_type?: string;
  config?: Record<string, any>;
  position?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  is_active?: boolean;
}

export interface CreateAlertRequest {
  name: string;
  description?: string;
  metric: string;
  condition: string;
  threshold: number;
}

export interface UpdateAlertRequest {
  name?: string;
  description?: string;
  metric?: string;
  condition?: string;
  threshold?: number;
  is_active?: boolean;
}

export interface AnalyticsStats {
  total_metrics: number;
  active_metrics: number;
  total_dashboards: number;
  public_dashboards: number;
  total_widgets: number;
  active_widgets: number;
  total_alerts: number;
  active_alerts: number;
  triggered_alerts: number;
  total_events: number;
  total_sessions: number;
  active_sessions: number;
  metrics_by_type: Record<string, number>;
  events_by_type: Record<string, number>;
  recent_events: AnalyticsEvent[];
  recent_sessions: AnalyticsSession[];
  top_metrics: Array<{
    metric: string;
    value: number;
    change: number;
  }>;
}

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }>;
}

export interface MetricData {
  metric: string;
  values: Array<{
    timestamp: string;
    value: number;
    labels: Record<string, string>;
  }>;
  chart_data: ChartData;
  stats: {
    min: number;
    max: number;
    avg: number;
    sum: number;
    count: number;
  };
}
