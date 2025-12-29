// Reporting Types - Complete implementation matching backend models

export interface Report {
  id: string;
  name: string;
  description?: string;
  type: 'sales' | 'orders' | 'customers' | 'payments' | 'inventory' | 'performance' | 'financial' | 'communication' | 'workshop' | 'custom';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  created_by: string;
  parameters: Record<string, any>;
  filters: Record<string, any>;
  data: Record<string, any>;
  file_path?: string;
  file_size?: number;
  error_message?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  created_by_name: string;
  created_by_username: string;
  type_display: string;
  format_display: string;
  status_display: string;
  file_size_display?: string;
  duration?: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description?: string;
  type: 'sales' | 'orders' | 'customers' | 'payments' | 'inventory' | 'performance' | 'financial' | 'communication' | 'workshop' | 'custom';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  template_config: Record<string, any>;
  default_parameters: Record<string, any>;
  default_filters: Record<string, any>;
  is_active: boolean;
  is_public: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  created_by_name: string;
  created_by_username: string;
  type_display: string;
  format_display: string;
}

export interface ReportSchedule {
  id: string;
  name: string;
  template: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
  cron_expression?: string;
  parameters: Record<string, any>;
  filters: Record<string, any>;
  recipients: string[];
  is_active: boolean;
  last_run?: string;
  next_run?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  created_by_name: string;
  created_by_username: string;
  template_name: string;
  frequency_display: string;
}

export interface ReportAccess {
  id: string;
  report: string;
  user: string;
  can_view: boolean;
  can_download: boolean;
  can_share: boolean;
  granted_by: string;
  granted_at: string;
  expires_at?: string;
  report_name: string;
  user_name: string;
  user_username: string;
  granted_by_name: string;
  granted_by_username: string;
}

export interface ReportShare {
  id: string;
  report: string;
  shared_by: string;
  shared_with: string;
  message?: string;
  can_download: boolean;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  report_name: string;
  shared_by_name: string;
  shared_by_username: string;
  shared_with_name: string;
  shared_with_username: string;
}

export interface ReportLog {
  id: string;
  report: string;
  user: string;
  action: string;
  details: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  report_name: string;
  user_name: string;
  user_username: string;
}

export interface ReportStats {
  total_reports: number;
  completed_reports: number;
  failed_reports: number;
  pending_reports: number;
  processing_reports: number;
  reports_by_type: Record<string, number>;
  reports_by_format: Record<string, number>;
  reports_by_status: Record<string, number>;
  total_file_size: number;
  average_generation_time: string;
  most_used_templates: Array<{
    template: string;
    usage_count: number;
  }>;
  recent_reports: Report[];
  top_users: Array<{
    user: string;
    report_count: number;
  }>;
}

export interface ReportFilters {
  type?: string;
  format?: string;
  status?: string;
  created_by?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface TemplateFilters {
  type?: string;
  format?: string;
  is_active?: boolean;
  is_public?: boolean;
  created_by?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface ScheduleFilters {
  template?: string;
  frequency?: string;
  is_active?: boolean;
  created_by?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface CreateReportRequest {
  name: string;
  description?: string;
  type: string;
  format: string;
  parameters?: Record<string, any>;
  filters?: Record<string, any>;
}

export interface UpdateReportRequest {
  name?: string;
  description?: string;
  parameters?: Record<string, any>;
  filters?: Record<string, any>;
}

export interface CreateTemplateRequest {
  name: string;
  description?: string;
  type: string;
  format: string;
  template_config: Record<string, any>;
  default_parameters?: Record<string, any>;
  default_filters?: Record<string, any>;
  is_active?: boolean;
  is_public?: boolean;
}

export interface UpdateTemplateRequest {
  name?: string;
  description?: string;
  type?: string;
  format?: string;
  template_config?: Record<string, any>;
  default_parameters?: Record<string, any>;
  default_filters?: Record<string, any>;
  is_active?: boolean;
  is_public?: boolean;
}

export interface CreateScheduleRequest {
  name: string;
  template: string;
  frequency: string;
  cron_expression?: string;
  parameters?: Record<string, any>;
  filters?: Record<string, any>;
  recipients?: string[];
  is_active?: boolean;
}

export interface UpdateScheduleRequest {
  name?: string;
  template?: string;
  frequency?: string;
  cron_expression?: string;
  parameters?: Record<string, any>;
  filters?: Record<string, any>;
  recipients?: string[];
  is_active?: boolean;
}

export interface CreateAccessRequest {
  report: string;
  user: string;
  can_view?: boolean;
  can_download?: boolean;
  can_share?: boolean;
  expires_at?: string;
}

export interface UpdateAccessRequest {
  can_view?: boolean;
  can_download?: boolean;
  can_share?: boolean;
  expires_at?: string;
}

export interface CreateShareRequest {
  report: string;
  shared_with: string;
  message?: string;
  can_download?: boolean;
  expires_at?: string;
}

export interface UpdateShareRequest {
  message?: string;
  can_download?: boolean;
  expires_at?: string;
  is_active?: boolean;
}

export interface ReportGenerationRequest {
  template_id?: string;
  type: string;
  format: string;
  name: string;
  description?: string;
  parameters?: Record<string, any>;
  filters?: Record<string, any>;
  email_recipients?: string[];
}

export interface ReportPreview {
  name: string;
  type: string;
  format: string;
  estimated_size: string;
  estimated_time: string;
  parameters: Record<string, any>;
  filters: Record<string, any>;
}

export interface ReportExportOptions {
  format: string;
  include_charts: boolean;
  include_raw_data: boolean;
  page_size: string;
  orientation: 'portrait' | 'landscape';
  watermark?: string;
  header_text?: string;
  footer_text?: string;
}

export interface ReportSchedulingOptions {
  frequency: string;
  cron_expression?: string;
  start_date?: string;
  end_date?: string;
  timezone: string;
  email_recipients: string[];
  auto_delete_after_days?: number;
}

export interface ReportTemplateVariable {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'select';
  label: string;
  description?: string;
  required: boolean;
  default_value?: any;
  options?: Array<{ value: any; label: string }>;
  validation_rules?: Record<string, any>;
}

export interface ReportChartConfig {
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'area';
  title: string;
  x_axis: string;
  y_axis: string;
  data_source: string;
  colors?: string[];
  show_legend: boolean;
  show_grid: boolean;
  show_values: boolean;
}

export interface ReportTableConfig {
  columns: Array<{
    field: string;
    label: string;
    type: 'string' | 'number' | 'date' | 'currency' | 'percentage';
    width?: number;
    align?: 'left' | 'center' | 'right';
    sortable: boolean;
    filterable: boolean;
  }>;
  pagination: boolean;
  page_size: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  show_totals: boolean;
  show_subtotals: boolean;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next?: string | null;
  previous?: string | null;
}