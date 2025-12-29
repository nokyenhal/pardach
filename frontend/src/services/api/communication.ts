import { apiClient } from './client';
import {
  Communication,
  Message,
  CommunicationTemplate,
  CommunicationNote,
  CommunicationRating,
  CommunicationCampaign,
  CommunicationFilters,
  MessageFilters,
  CreateCommunicationRequest,
  UpdateCommunicationRequest,
  CreateMessageRequest,
  UpdateMessageRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  CreateNoteRequest,
  CreateRatingRequest,
  CommunicationStats,
  MessagePreview,
  PaginatedResponse,
} from '../../shared/types/communication.types';

export const communicationApi = {
  // Communications
  getCommunications: (filters?: CommunicationFilters) =>
    apiClient.get<PaginatedResponse<Communication>>('/communication/communications/', { params: filters }),
  
  getCommunication: (id: string) =>
    apiClient.get<Communication>(`/communication/communications/${id}/`),
  
  createCommunication: (data: CreateCommunicationRequest) =>
    apiClient.post<Communication>('/communication/communications/', data),
  
  updateCommunication: (id: string, data: UpdateCommunicationRequest) =>
    apiClient.patch<Communication>(`/communication/communications/${id}/`, data),
  
  deleteCommunication: (id: string) =>
    apiClient.delete(`/communication/communications/${id}/`),
  
  sendCommunication: (id: string) =>
    apiClient.post<Communication>(`/communication/communications/${id}/send/`),
  
  cancelCommunication: (id: string) =>
    apiClient.post<Communication>(`/communication/communications/${id}/cancel/`),
  
  duplicateCommunication: (id: string) =>
    apiClient.post<Communication>(`/communication/communications/${id}/duplicate/`),
  
  getCommunicationStats: (id: string) =>
    apiClient.get<CommunicationStats>(`/communication/communications/${id}/stats/`),

  // Messages
  getMessages: (filters?: MessageFilters) =>
    apiClient.get<PaginatedResponse<Message>>('/communication/messages/', { params: filters }),
  
  getMessage: (id: string) =>
    apiClient.get<Message>(`/communication/messages/${id}/`),
  
  createMessage: (data: CreateMessageRequest) =>
    apiClient.post<Message>('/communication/messages/', data),
  
  updateMessage: (id: string, data: UpdateMessageRequest) =>
    apiClient.patch<Message>(`/communication/messages/${id}/`, data),
  
  deleteMessage: (id: string) =>
    apiClient.delete(`/communication/messages/${id}/`),
  
  getCommunicationMessages: (communicationId: string, filters?: MessageFilters) =>
    apiClient.get<PaginatedResponse<Message>>('/communication/messages/', { params: { ...filters, communication: communicationId } }),

  // Templates
  getTemplates: (filters?: any) =>
    apiClient.get<PaginatedResponse<CommunicationTemplate>>('/communication/templates/', { params: filters }),
  
  getTemplate: (id: string) =>
    apiClient.get<CommunicationTemplate>(`/communication/templates/${id}/`),
  
  createTemplate: (data: CreateTemplateRequest) =>
    apiClient.post<CommunicationTemplate>('/communication/templates/', data),
  
  updateTemplate: (id: string, data: UpdateTemplateRequest) =>
    apiClient.patch<CommunicationTemplate>(`/communication/templates/${id}/`, data),
  
  deleteTemplate: (id: string) =>
    apiClient.delete(`/communication/templates/${id}/`),
  
  duplicateTemplate: (id: string) =>
    apiClient.post<CommunicationTemplate>(`/communication/templates/${id}/duplicate/`),
  
  previewTemplate: (id: string, variables?: Record<string, any>) =>
    apiClient.post<MessagePreview>(`/communication/templates/${id}/preview/`, { variables }),

  // Notes
  getCommunicationNotes: (communicationId: string) =>
    apiClient.get<CommunicationNote[]>('/communication/notes/', { params: { communication: communicationId } }),
  
  createNote: (data: CreateNoteRequest) =>
    apiClient.post<CommunicationNote>('/communication/notes/', data),
  
  updateNote: (id: string, data: Partial<CreateNoteRequest>) =>
    apiClient.patch<CommunicationNote>(`/communication/notes/${id}/`, data),
  
  deleteNote: (id: string) =>
    apiClient.delete(`/communication/notes/${id}/`),

  // Ratings
  getCommunicationRatings: (communicationId: string) =>
    apiClient.get<CommunicationRating[]>('/communication/ratings/', { params: { communication: communicationId } }),
  
  createRating: (data: CreateRatingRequest) =>
    apiClient.post<CommunicationRating>('/communication/ratings/', data),
  
  updateRating: (id: string, data: Partial<CreateRatingRequest>) =>
    apiClient.patch<CommunicationRating>(`/communication/ratings/${id}/`, data),
  
  deleteRating: (id: string) =>
    apiClient.delete(`/communication/ratings/${id}/`),

  // Campaigns
  getCampaigns: (filters?: any) =>
    apiClient.get<PaginatedResponse<CommunicationCampaign>>('/communication/campaigns/', { params: filters }),
  
  getCampaign: (id: string) =>
    apiClient.get<CommunicationCampaign>(`/communication/campaigns/${id}/`),
  
  createCampaign: (data: any) =>
    apiClient.post<CommunicationCampaign>('/communication/campaigns/', data),
  
  updateCampaign: (id: string, data: any) =>
    apiClient.patch<CommunicationCampaign>(`/communication/campaigns/${id}/`, data),
  
  deleteCampaign: (id: string) =>
    apiClient.delete(`/communication/campaigns/${id}/`),
  
  startCampaign: (id: string) =>
    apiClient.post<CommunicationCampaign>(`/communication/campaigns/${id}/start/`),
  
  pauseCampaign: (id: string) =>
    apiClient.post<CommunicationCampaign>(`/communication/campaigns/${id}/pause/`),
  
  completeCampaign: (id: string) =>
    apiClient.post<CommunicationCampaign>(`/communication/campaigns/${id}/complete/`),

  // Analytics & Stats  
  getCommunicationStatsSummary: (filters?: any) =>
    apiClient.get<CommunicationStats>('/communication/stats/', { params: filters }),
  
  getMessageStats: (filters?: any) =>
    apiClient.get<any>('/communication/message-stats/', { params: filters }),
  
  getTemplateStats: (filters?: any) =>
    apiClient.get<any>('/communication/template-stats/', { params: filters }),
  
  getCampaignStats: (filters?: any) =>
    apiClient.get<any>('/communication/campaign-stats/', { params: filters }),

  // Bulk Operations
  bulkSendCommunications: (communicationIds: string[]) =>
    apiClient.post<any>('/communication/bulk-send/', { communication_ids: communicationIds }),
  
  bulkCancelCommunications: (communicationIds: string[]) =>
    apiClient.post<any>('/communication/bulk-cancel/', { communication_ids: communicationIds }),
  
  bulkDeleteCommunications: (communicationIds: string[]) =>
    apiClient.post<any>('/communication/bulk-delete/', { communication_ids: communicationIds }),

  // File Operations
  uploadAttachment: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<{ url: string; filename: string }>('/communication/upload-attachment/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  downloadAttachment: (filename: string) =>
    apiClient.get(`/communication/download-attachment/${filename}/`, { responseType: 'blob' }),

  // Preview & Testing
  previewCommunication: (data: Partial<CreateCommunicationRequest>) =>
    apiClient.post<MessagePreview>('/communication/preview/', data),
  
  testCommunication: (data: Partial<CreateCommunicationRequest>, testRecipients: string[]) =>
    apiClient.post<Message>('/communication/test/', { ...data, test_recipients: testRecipients }),

  // Recipients
  getRecipients: (type: 'user' | 'group' | 'all', search?: string) =>
    apiClient.get<any[]>(`/communication/recipients/${type}/`, { params: { search } }),
  
  validateRecipients: (recipients: string[]) =>
    apiClient.post<{ valid: string[]; invalid: string[] }>('/communication/validate-recipients/', { recipients }),

  // Settings
  getCommunicationSettings: () =>
    apiClient.get<any>('/communication/settings/'),
  
  updateCommunicationSettings: (data: any) =>
    apiClient.patch<any>('/communication/settings/', data),
};