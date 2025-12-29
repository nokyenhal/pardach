import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communicationApi } from '../services/api/communication';
import {
  CreateMessageRequest,
  UpdateMessageRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  CreateNoteRequest,
  CreateRatingRequest,
} from '../shared/types/communication.types';
import {
  Communication,
  Message,
  CommunicationFilters,
  MessageFilters,
  CreateCommunicationRequest,
  UpdateCommunicationRequest,
} from '../shared/types/communication.types';

// Helper to extract data from AxiosResponse
const extractData = <T,>(response: any): T => response.data;

export const useCommunications = (filters?: CommunicationFilters) => {
  return useQuery({
    queryKey: ['communications', filters],
    queryFn: () => communicationApi.getCommunications(filters),
  });
};

export const useCommunication = (id: string) => {
  return useQuery({
    queryKey: ['communication', id],
    queryFn: () => communicationApi.getCommunication(id),
    enabled: !!id,
    select: extractData,
  });
};

export const useCreateCommunication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCommunicationRequest) => communicationApi.createCommunication(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communications'] }),
  });
};

export const useUpdateCommunication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCommunicationRequest }) =>
      communicationApi.updateCommunication(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
      queryClient.invalidateQueries({ queryKey: ['communication', id] });
    },
  });
};

export const useDeleteCommunication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.deleteCommunication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
    },
  });
};

export const useSendCommunication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.sendCommunication(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communications'] }),
  });
};

export const useCancelCommunication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.cancelCommunication(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communications'] }),
  });
};

export const useDuplicateCommunication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.duplicateCommunication(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communications'] }),
  });
};

// Message Hooks
export const useMessages = (filters?: MessageFilters) => {
  return useQuery({
    queryKey: ['messages', filters],
    queryFn: () => communicationApi.getMessages(filters),
    select: extractData,
  });
};

export const useMessage = (id: string) => {
  return useQuery({
    queryKey: ['message', id],
    queryFn: () => communicationApi.getMessage(id),
    enabled: !!id,
    select: extractData,
  });
};

export const useCommunicationMessages = (communicationId: string, filters?: MessageFilters) => {
  return useQuery({
    queryKey: ['communication-messages', communicationId, filters],
    queryFn: () => communicationApi.getCommunicationMessages(communicationId, filters),
    enabled: !!communicationId,
  });
};

export const useCreateMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMessageRequest) => communicationApi.createMessage(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['communication-messages', variables.communication] });
    },
  });
};

export const useUpdateMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMessageRequest }) =>
      communicationApi.updateMessage(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['message', id] });
    },
  });
};

export const useDeleteMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.deleteMessage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
  });
};

// Template Hooks
export const useTemplates = (filters?: any) => {
  return useQuery({
    queryKey: ['templates', filters],
    queryFn: () => communicationApi.getTemplates(filters),
  });
};

export const useTemplate = (id: string) => {
  return useQuery({
    queryKey: ['template', id],
    queryFn: () => communicationApi.getTemplate(id),
    enabled: !!id,
  });
};

export const useCreateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTemplateRequest) => communicationApi.createTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useUpdateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTemplateRequest }) =>
      communicationApi.updateTemplate(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      queryClient.invalidateQueries({ queryKey: ['template', id] });
    },
  });
};

export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.deleteTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useDuplicateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.duplicateTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const usePreviewTemplate = () => {
  return useMutation({
    mutationFn: ({ id, variables }: { id: string; variables?: Record<string, any> }) =>
      communicationApi.previewTemplate(id, variables),
  });
};

// Note Hooks
export const useCommunicationNotes = (communicationId: string) => {
  return useQuery({
    queryKey: ['communication-notes', communicationId],
    queryFn: () => communicationApi.getCommunicationNotes(communicationId),
    enabled: !!communicationId,
  });
};

export const useCreateNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateNoteRequest) => communicationApi.createNote(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communication-notes', variables.communication] });
    },
  });
};

export const useUpdateNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateNoteRequest> }) =>
      communicationApi.updateNote(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communication-notes'] });
    },
  });
};

export const useDeleteNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.deleteNote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communication-notes'] });
    },
  });
};

// Rating Hooks
export const useCommunicationRatings = (communicationId: string) => {
  return useQuery({
    queryKey: ['communication-ratings', communicationId],
    queryFn: () => communicationApi.getCommunicationRatings(communicationId),
    enabled: !!communicationId,
  });
};

export const useCreateRating = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRatingRequest) => communicationApi.createRating(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communication-ratings', variables.communication] });
    },
  });
};

export const useUpdateRating = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateRatingRequest> }) =>
      communicationApi.updateRating(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communication-ratings'] });
    },
  });
};

export const useDeleteRating = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.deleteRating(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communication-ratings'] });
    },
  });
};

// Campaign Hooks
export const useCampaigns = (filters?: any) => {
  return useQuery({
    queryKey: ['campaigns', filters],
    queryFn: () => communicationApi.getCampaigns(filters),
  });
};

export const useCampaign = (id: string) => {
  return useQuery({
    queryKey: ['campaign', id],
    queryFn: () => communicationApi.getCampaign(id),
    enabled: !!id,
  });
};

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => communicationApi.createCampaign(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
};

export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      communicationApi.updateCampaign(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
    },
  });
};

export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
};

export const useStartCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.startCampaign(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
    },
  });
};

export const usePauseCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.pauseCampaign(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
    },
  });
};

export const useCompleteCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communicationApi.completeCampaign(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
    },
  });
};

// Stats Hooks
export const useCommunicationStats = () => {
  return useQuery({
    queryKey: ['communication-stats'],
    queryFn: () => communicationApi.getCommunicationStats('overall'),
  });
};

export const useMessageStats = (filters?: any) => {
  return useQuery({
    queryKey: ['message-stats', filters],
    queryFn: () => communicationApi.getMessageStats(filters),
  });
};

export const useTemplateStats = (filters?: any) => {
  return useQuery({
    queryKey: ['template-stats', filters],
    queryFn: () => communicationApi.getTemplateStats(filters),
  });
};

export const useCampaignStats = (filters?: any) => {
  return useQuery({
    queryKey: ['campaign-stats', filters],
    queryFn: () => communicationApi.getCampaignStats(filters),
  });
};

// Bulk Operations Hooks
export const useBulkSendCommunications = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (communicationIds: string[]) => communicationApi.bulkSendCommunications(communicationIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
    },
  });
};

export const useBulkCancelCommunications = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (communicationIds: string[]) => communicationApi.bulkCancelCommunications(communicationIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
    },
  });
};

export const useBulkDeleteCommunications = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (communicationIds: string[]) => communicationApi.bulkDeleteCommunications(communicationIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
    },
  });
};

// File Operations Hooks
export const useUploadAttachment = () => {
  return useMutation({
    mutationFn: (file: File) => communicationApi.uploadAttachment(file),
  });
};

export const useDownloadAttachment = () => {
  return useMutation({
    mutationFn: (filename: string) => communicationApi.downloadAttachment(filename),
  });
};

// Preview & Testing Hooks
export const usePreviewCommunication = () => {
  return useMutation({
    mutationFn: (data: Partial<CreateCommunicationRequest>) => communicationApi.previewCommunication(data),
  });
};

export const useTestCommunication = () => {
  return useMutation({
    mutationFn: ({ data, testRecipients }: { data: Partial<CreateCommunicationRequest>; testRecipients: string[] }) =>
      communicationApi.testCommunication(data, testRecipients),
  });
};

// Recipients Hooks
export const useRecipients = (type: 'user' | 'group' | 'all', search?: string) => {
  return useQuery({
    queryKey: ['recipients', type, search],
    queryFn: () => communicationApi.getRecipients(type, search),
  });
};

export const useValidateRecipients = () => {
  return useMutation({
    mutationFn: (recipients: string[]) => communicationApi.validateRecipients(recipients),
  });
};

// Settings Hooks
export const useCommunicationSettings = () => {
  return useQuery({
    queryKey: ['communication-settings'],
    queryFn: () => communicationApi.getCommunicationSettings(),
  });
};

export const useUpdateCommunicationSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => communicationApi.updateCommunicationSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communication-settings'] });
    },
  });
};
