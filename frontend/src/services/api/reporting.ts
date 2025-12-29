import { apiClient } from './client';
import {
  Report,
  ReportTemplate,
  ReportSchedule,
  ReportAccess,
  ReportShare,
  ReportLog,
  ReportStats,
  ReportFilters,
  TemplateFilters,
  ScheduleFilters,
  CreateReportRequest,
  UpdateReportRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  CreateScheduleRequest,
  UpdateScheduleRequest,
  CreateAccessRequest,
  UpdateAccessRequest,
  CreateShareRequest,
  UpdateShareRequest,
  ReportGenerationRequest,
  ReportPreview,
  ReportExportOptions,
  ReportSchedulingOptions,
  PaginatedResponse,
} from '../../shared/types/reporting.types';

export const reportingApi = {
  // Reports
  getReports: (filters?: ReportFilters) =>
    apiClient.get<PaginatedResponse<Report>>('/reporting/reports/', { params: filters }),
  
  getReport: (id: string) =>
    apiClient.get<Report>(`/reporting/reports/${id}/`),
  
  createReport: (data: CreateReportRequest) =>
    apiClient.post<Report>('/reporting/reports/', data),
  
  updateReport: (id: string, data: UpdateReportRequest) =>
    apiClient.patch<Report>(`/reporting/reports/${id}/`, data),
  
  deleteReport: (id: string) =>
    apiClient.delete(`/reporting/reports/${id}/`),
  
  generateReport: (data: ReportGenerationRequest) =>
    apiClient.post<Report>('/reporting/reports/generate/', data),
  
  downloadReport: (id: string) =>
    apiClient.get(`/reporting/reports/${id}/download/`, { responseType: 'blob' }),
  
  previewReport: (data: Partial<ReportGenerationRequest>) =>
    apiClient.post<ReportPreview>('/reporting/reports/preview/', data),
  
  cancelReport: (id: string) =>
    apiClient.post<Report>(`/reporting/reports/${id}/cancel/`),
  
  duplicateReport: (id: string) =>
    apiClient.post<Report>(`/reporting/reports/${id}/duplicate/`),
  
  getReportLogs: (id: string) =>
    apiClient.get<ReportLog[]>(`/reporting/reports/${id}/logs/`),

  // Templates
  getTemplates: (filters?: TemplateFilters) =>
    apiClient.get<PaginatedResponse<ReportTemplate>>('/reporting/templates/', { params: filters }),
  
  getTemplate: (id: string) =>
    apiClient.get<ReportTemplate>(`/reporting/templates/${id}/`),
  
  createTemplate: (data: CreateTemplateRequest) =>
    apiClient.post<ReportTemplate>('/reporting/templates/', data),
  
  updateTemplate: (id: string, data: UpdateTemplateRequest) =>
    apiClient.patch<ReportTemplate>(`/reporting/templates/${id}/`, data),
  
  deleteTemplate: (id: string) =>
    apiClient.delete(`/reporting/templates/${id}/`),
  
  duplicateTemplate: (id: string) =>
    apiClient.post<ReportTemplate>(`/reporting/templates/${id}/duplicate/`),
  
  previewTemplate: (id: string, parameters?: Record<string, any>) =>
    apiClient.post<ReportPreview>(`/reporting/templates/${id}/preview/`, { parameters }),
  
  exportTemplate: (id: string) =>
    apiClient.get(`/reporting/templates/${id}/export/`, { responseType: 'blob' }),
  
  importTemplate: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<ReportTemplate>('/reporting/templates/import/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Schedules
  getSchedules: (filters?: ScheduleFilters) =>
    apiClient.get<PaginatedResponse<ReportSchedule>>('/reporting/schedules/', { params: filters }),
  
  getSchedule: (id: string) =>
    apiClient.get<ReportSchedule>(`/reporting/schedules/${id}/`),
  
  createSchedule: (data: CreateScheduleRequest) =>
    apiClient.post<ReportSchedule>('/reporting/schedules/', data),
  
  updateSchedule: (id: string, data: UpdateScheduleRequest) =>
    apiClient.patch<ReportSchedule>(`/reporting/schedules/${id}/`, data),
  
  deleteSchedule: (id: string) =>
    apiClient.delete(`/reporting/schedules/${id}/`),
  
  activateSchedule: (id: string) =>
    apiClient.post<ReportSchedule>(`/reporting/schedules/${id}/activate/`),
  
  deactivateSchedule: (id: string) =>
    apiClient.post<ReportSchedule>(`/reporting/schedules/${id}/deactivate/`),
  
  runScheduleNow: (id: string) =>
    apiClient.post<ReportSchedule>(`/reporting/schedules/${id}/run-now/`),
  
  getScheduleHistory: (id: string) =>
    apiClient.get<Report[]>(`/reporting/schedules/${id}/history/`),

  // Access Control
  getReportAccess: (reportId: string) =>
    apiClient.get<ReportAccess[]>(`/reporting/reports/${reportId}/access/`),
  
  createAccess: (data: CreateAccessRequest) =>
    apiClient.post<ReportAccess>('/reporting/access/', data),
  
  updateAccess: (id: string, data: UpdateAccessRequest) =>
    apiClient.patch<ReportAccess>(`/reporting/access/${id}/`, data),
  
  deleteAccess: (id: string) =>
    apiClient.delete(`/reporting/access/${id}/`),
  
  getMyAccess: () =>
    apiClient.get<ReportAccess[]>('/reporting/my-access/'),

  // Sharing
  getReportShares: (reportId: string) =>
    apiClient.get<ReportShare[]>(`/reporting/reports/${reportId}/shares/`),
  
  createShare: (data: CreateShareRequest) =>
    apiClient.post<ReportShare>('/reporting/shares/', data),
  
  updateShare: (id: string, data: UpdateShareRequest) =>
    apiClient.patch<ReportShare>(`/reporting/shares/${id}/`, data),
  
  deleteShare: (id: string) =>
    apiClient.delete(`/reporting/shares/${id}/`),
  
  getSharedWithMe: () =>
    apiClient.get<ReportShare[]>('/reporting/shared-with-me/'),
  
  acceptShare: (id: string) =>
    apiClient.post<ReportShare>(`/reporting/shares/${id}/accept/`),
  
  rejectShare: (id: string) =>
    apiClient.post<ReportShare>(`/reporting/shares/${id}/reject/`),

  // Analytics & Stats
  getReportStats: (filters?: any) =>
    apiClient.get<ReportStats>('/reporting/stats/', { params: filters }),
  
  getTemplateStats: (filters?: any) =>
    apiClient.get<any>('/reporting/template-stats/', { params: filters }),
  
  getScheduleStats: (filters?: any) =>
    apiClient.get<any>('/reporting/schedule-stats/', { params: filters }),
  
  getUserStats: (userId?: string) =>
    apiClient.get<any>(`/reporting/user-stats/${userId || 'me'}/`),

  // Bulk Operations
  bulkDeleteReports: (reportIds: string[]) =>
    apiClient.post<any>('/reporting/bulk-delete-reports/', { report_ids: reportIds }),
  
  bulkCancelReports: (reportIds: string[]) =>
    apiClient.post<any>('/reporting/bulk-cancel-reports/', { report_ids: reportIds }),
  
  bulkDownloadReports: (reportIds: string[]) =>
    apiClient.post<any>('/reporting/bulk-download-reports/', { report_ids: reportIds }),
  
  bulkShareReports: (reportIds: string[], sharedWith: string[]) =>
    apiClient.post<any>('/reporting/bulk-share-reports/', { report_ids: reportIds, shared_with: sharedWith }),

  // Export & Import
  exportReports: (reportIds: string[], options: ReportExportOptions) =>
    apiClient.post<any>('/reporting/export-reports/', { report_ids: reportIds, options }),
  
  importReports: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<any>('/reporting/import-reports/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Statistics
  getStats: () =>
    apiClient.get<ReportStats>('/reporting/stats/'),

  // File Operations
  uploadReportFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<{ url: string; filename: string }>('/reporting/upload-file/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  downloadReportFile: (filename: string) =>
    apiClient.get(`/reporting/download-file/${filename}/`, { responseType: 'blob' }),

  // Validation & Testing
  validateTemplate: (templateId: string, parameters: Record<string, any>) =>
    apiClient.post<any>(`/reporting/templates/${templateId}/validate/`, { parameters }),
  
  testReport: (data: Partial<ReportGenerationRequest>) =>
    apiClient.post<Report>('/reporting/test-report/', data),
  
  validateSchedule: (data: Partial<CreateScheduleRequest>) =>
    apiClient.post<any>('/reporting/validate-schedule/', data),

  // Settings & Configuration
  getReportSettings: () =>
    apiClient.get<any>('/reporting/settings/'),
  
  updateReportSettings: (data: any) =>
    apiClient.patch<any>('/reporting/settings/', data),
  
  getReportTypes: () =>
    apiClient.get<any[]>('/reporting/report-types/'),
  
  getReportFormats: () =>
    apiClient.get<any[]>('/reporting/report-formats/'),
  
  getScheduleFrequencies: () =>
    apiClient.get<any[]>('/reporting/schedule-frequencies/'),

  // Advanced Features
  createCustomReport: (data: any) =>
    apiClient.post<Report>('/reporting/custom-reports/', data),
  
  getReportData: (reportId: string, filters?: any) =>
    apiClient.get<any>(`/reporting/reports/${reportId}/data/`, { params: filters }),
  
  updateReportData: (reportId: string, data: any) =>
    apiClient.patch<any>(`/reporting/reports/${reportId}/data/`, data),
  
  getReportCharts: (reportId: string) =>
    apiClient.get<any[]>(`/reporting/reports/${reportId}/charts/`),
  
  createReportChart: (reportId: string, data: any) =>
    apiClient.post<any>(`/reporting/reports/${reportId}/charts/`, data),
  
  updateReportChart: (reportId: string, chartId: string, data: any) =>
    apiClient.patch<any>(`/reporting/reports/${reportId}/charts/${chartId}/`, data),
  
  deleteReportChart: (reportId: string, chartId: string) =>
    apiClient.delete(`/reporting/reports/${reportId}/charts/${chartId}/`),

  // Notifications
  getReportNotifications: () =>
    apiClient.get<any[]>('/reporting/notifications/'),
  
  markNotificationRead: (id: string) =>
    apiClient.post<any>(`/reporting/notifications/${id}/read/`),
  
  markAllNotificationsRead: () =>
    apiClient.post<any>('/reporting/notifications/mark-all-read/'),
};