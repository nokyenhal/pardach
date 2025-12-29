import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportingApi } from '../services/api/reporting';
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
} from '../shared/types/reporting.types';

// Report Hooks
export const useReports = (filters?: ReportFilters) => {
  return useQuery({
    queryKey: ['reports', filters],
    queryFn: () => reportingApi.getReports(filters),
  });
};

export const useReport = (id: string) => {
  return useQuery({
    queryKey: ['report', id],
    queryFn: () => reportingApi.getReport(id),
    enabled: !!id,
  });
};

export const useCreateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReportRequest) => reportingApi.createReport(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useUpdateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateReportRequest }) =>
      reportingApi.updateReport(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['report', id] });
    },
  });
};

export const useDeleteReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.deleteReport(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useGenerateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ReportGenerationRequest) => reportingApi.generateReport(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useDownloadReport = () => {
  return useMutation({
    mutationFn: (id: string) => reportingApi.downloadReport(id),
  });
};

export const usePreviewReport = () => {
  return useMutation({
    mutationFn: (data: Partial<ReportGenerationRequest>) => reportingApi.previewReport(data),
  });
};

export const useCancelReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.cancelReport(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['report', id] });
    },
  });
};

export const useDuplicateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.duplicateReport(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useReportLogs = (id: string) => {
  return useQuery({
    queryKey: ['report-logs', id],
    queryFn: () => reportingApi.getReportLogs(id),
    enabled: !!id,
  });
};

// Template Hooks
export const useTemplates = (filters?: TemplateFilters) => {
  return useQuery({
    queryKey: ['templates', filters],
    queryFn: () => reportingApi.getTemplates(filters),
  });
};

export const useTemplate = (id: string) => {
  return useQuery({
    queryKey: ['template', id],
    queryFn: () => reportingApi.getTemplate(id),
    enabled: !!id,
  });
};

export const useCreateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTemplateRequest) => reportingApi.createTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useUpdateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTemplateRequest }) =>
      reportingApi.updateTemplate(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      queryClient.invalidateQueries({ queryKey: ['template', id] });
    },
  });
};

export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.deleteTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useDuplicateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.duplicateTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const usePreviewTemplate = () => {
  return useMutation({
    mutationFn: ({ id, parameters }: { id: string; parameters?: Record<string, any> }) =>
      reportingApi.previewTemplate(id, parameters),
  });
};

export const useExportTemplate = () => {
  return useMutation({
    mutationFn: (id: string) => reportingApi.exportTemplate(id),
  });
};

export const useImportTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => reportingApi.importTemplate(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

// Schedule Hooks
export const useSchedules = (filters?: ScheduleFilters) => {
  return useQuery({
    queryKey: ['schedules', filters],
    queryFn: () => reportingApi.getSchedules(filters),
  });
};

export const useSchedule = (id: string) => {
  return useQuery({
    queryKey: ['schedule', id],
    queryFn: () => reportingApi.getSchedule(id),
    enabled: !!id,
  });
};

export const useCreateSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateScheduleRequest) => reportingApi.createSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
};

export const useUpdateSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateScheduleRequest }) =>
      reportingApi.updateSchedule(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      queryClient.invalidateQueries({ queryKey: ['schedule', id] });
    },
  });
};

export const useDeleteSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
};

export const useActivateSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.activateSchedule(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      queryClient.invalidateQueries({ queryKey: ['schedule', id] });
    },
  });
};

export const useDeactivateSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.deactivateSchedule(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      queryClient.invalidateQueries({ queryKey: ['schedule', id] });
    },
  });
};

export const useRunScheduleNow = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.runScheduleNow(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      queryClient.invalidateQueries({ queryKey: ['schedule', id] });
    },
  });
};

export const useScheduleHistory = (id: string) => {
  return useQuery({
    queryKey: ['schedule-history', id],
    queryFn: () => reportingApi.getScheduleHistory(id),
    enabled: !!id,
  });
};

// Access Control Hooks
export const useReportAccess = (reportId: string) => {
  return useQuery({
    queryKey: ['report-access', reportId],
    queryFn: () => reportingApi.getReportAccess(reportId),
    enabled: !!reportId,
  });
};

export const useCreateAccess = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAccessRequest) => reportingApi.createAccess(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['report-access', variables.report] });
    },
  });
};

export const useUpdateAccess = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAccessRequest }) =>
      reportingApi.updateAccess(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-access'] });
    },
  });
};

export const useDeleteAccess = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.deleteAccess(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-access'] });
    },
  });
};

export const useMyAccess = () => {
  return useQuery({
    queryKey: ['my-access'],
    queryFn: () => reportingApi.getMyAccess(),
  });
};

// Sharing Hooks
export const useReportShares = (reportId: string) => {
  return useQuery({
    queryKey: ['report-shares', reportId],
    queryFn: () => reportingApi.getReportShares(reportId),
    enabled: !!reportId,
  });
};

export const useCreateShare = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateShareRequest) => reportingApi.createShare(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['report-shares', variables.report] });
    },
  });
};

export const useUpdateShare = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateShareRequest }) =>
      reportingApi.updateShare(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-shares'] });
    },
  });
};

export const useDeleteShare = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.deleteShare(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-shares'] });
    },
  });
};

export const useSharedWithMe = () => {
  return useQuery({
    queryKey: ['shared-with-me'],
    queryFn: () => reportingApi.getSharedWithMe(),
  });
};

export const useAcceptShare = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.acceptShare(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shared-with-me'] });
    },
  });
};

export const useRejectShare = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.rejectShare(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shared-with-me'] });
    },
  });
};

// Stats Hooks
export const useReportStats = (filters?: any) => {
  return useQuery({
    queryKey: ['report-stats', filters],
    queryFn: () => reportingApi.getReportStats(filters),
  });
};

export const useTemplateStats = (filters?: any) => {
  return useQuery({
    queryKey: ['template-stats', filters],
    queryFn: () => reportingApi.getTemplateStats(filters),
  });
};

export const useScheduleStats = (filters?: any) => {
  return useQuery({
    queryKey: ['schedule-stats', filters],
    queryFn: () => reportingApi.getScheduleStats(filters),
  });
};

export const useUserStats = (userId?: string) => {
  return useQuery({
    queryKey: ['user-stats', userId],
    queryFn: () => reportingApi.getUserStats(userId),
  });
};

// Bulk Operations Hooks
export const useBulkDeleteReports = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reportIds: string[]) => reportingApi.bulkDeleteReports(reportIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useBulkCancelReports = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reportIds: string[]) => reportingApi.bulkCancelReports(reportIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useBulkDownloadReports = () => {
  return useMutation({
    mutationFn: (reportIds: string[]) => reportingApi.bulkDownloadReports(reportIds),
  });
};

export const useBulkShareReports = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportIds, sharedWith }: { reportIds: string[]; sharedWith: string[] }) =>
      reportingApi.bulkShareReports(reportIds, sharedWith),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-shares'] });
    },
  });
};

// Export & Import Hooks
export const useExportReports = () => {
  return useMutation({
    mutationFn: ({ reportIds, options }: { reportIds: string[]; options: ReportExportOptions }) =>
      reportingApi.exportReports(reportIds, options),
  });
};

export const useImportReports = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => reportingApi.importReports(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

// File Operations Hooks
export const useUploadReportFile = () => {
  return useMutation({
    mutationFn: (file: File) => reportingApi.uploadReportFile(file),
  });
};

export const useDownloadReportFile = () => {
  return useMutation({
    mutationFn: (filename: string) => reportingApi.downloadReportFile(filename),
  });
};

// Validation & Testing Hooks
export const useValidateTemplate = () => {
  return useMutation({
    mutationFn: ({ templateId, parameters }: { templateId: string; parameters: Record<string, any> }) =>
      reportingApi.validateTemplate(templateId, parameters),
  });
};

export const useTestReport = () => {
  return useMutation({
    mutationFn: (data: Partial<ReportGenerationRequest>) => reportingApi.testReport(data),
  });
};

export const useValidateSchedule = () => {
  return useMutation({
    mutationFn: (data: Partial<CreateScheduleRequest>) => reportingApi.validateSchedule(data),
  });
};

// Settings & Configuration Hooks
export const useReportSettings = () => {
  return useQuery({
    queryKey: ['report-settings'],
    queryFn: () => reportingApi.getReportSettings(),
  });
};

export const useUpdateReportSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => reportingApi.updateReportSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-settings'] });
    },
  });
};

export const useReportTypes = () => {
  return useQuery({
    queryKey: ['report-types'],
    queryFn: () => reportingApi.getReportTypes(),
  });
};

export const useReportFormats = () => {
  return useQuery({
    queryKey: ['report-formats'],
    queryFn: () => reportingApi.getReportFormats(),
  });
};

export const useScheduleFrequencies = () => {
  return useQuery({
    queryKey: ['schedule-frequencies'],
    queryFn: () => reportingApi.getScheduleFrequencies(),
  });
};

// Advanced Features Hooks
export const useCreateCustomReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => reportingApi.createCustomReport(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useReportData = (reportId: string, filters?: any) => {
  return useQuery({
    queryKey: ['report-data', reportId, filters],
    queryFn: () => reportingApi.getReportData(reportId, filters),
    enabled: !!reportId,
  });
};

export const useUpdateReportData = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, data }: { reportId: string; data: any }) =>
      reportingApi.updateReportData(reportId, data),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: ['report-data', reportId] });
    },
  });
};

export const useReportCharts = (reportId: string) => {
  return useQuery({
    queryKey: ['report-charts', reportId],
    queryFn: () => reportingApi.getReportCharts(reportId),
    enabled: !!reportId,
  });
};

export const useCreateReportChart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, data }: { reportId: string; data: any }) =>
      reportingApi.createReportChart(reportId, data),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: ['report-charts', reportId] });
    },
  });
};

export const useUpdateReportChart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, chartId, data }: { reportId: string; chartId: string; data: any }) =>
      reportingApi.updateReportChart(reportId, chartId, data),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: ['report-charts', reportId] });
    },
  });
};

export const useDeleteReportChart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, chartId }: { reportId: string; chartId: string }) =>
      reportingApi.deleteReportChart(reportId, chartId),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: ['report-charts', reportId] });
    },
  });
};

// Notifications Hooks
export const useReportNotifications = () => {
  return useQuery({
    queryKey: ['report-notifications'],
    queryFn: () => reportingApi.getReportNotifications(),
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportingApi.markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-notifications'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => reportingApi.markAllNotificationsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-notifications'] });
    },
  });
};
