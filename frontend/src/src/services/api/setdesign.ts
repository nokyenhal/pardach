import { apiClient } from './client';

export interface UserTemplate {
  id: string;
  template_id: string;
  user: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  measurements: Record<string, any>;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface SetDesign {
  id: string;
  user_template: UserTemplate;
  status: 'pending' | 'in_progress' | 'review' | 'approved' | 'needs_revision' | 'done';
  assigned_to: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  preview_file?: string;
  output_file?: string;
  thumbnail?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  order?: {
    id: string;
    order_number: string;
    customer_name: string;
  };
}

export interface SetDesignCreateData {
  template_id: string;
  measurements: Record<string, any>;
  order_id?: string;
}

export interface SetDesignUpdateData {
  status?: string;
  notes?: string;
  assigned_to?: string;
}

export interface SetDesignFilters {
  status?: string;
  assigned_to?: string;
  order_id?: string;
  template_id?: string;
  page?: number;
  page_size?: number;
  ordering?: string;
}

export const setDesignApi = {
  // Get all set designs
  getSetDesigns: (filters?: SetDesignFilters) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: SetDesign[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/templates/set-designs/?${queryParams.toString()}`);
  },

  // Get single set design
  getSetDesign: (id: string) => {
    return apiClient.get<SetDesign>(`/templates/set-designs/${id}/`);
  },

  // Create set design from user template
  createSetDesign: (data: SetDesignCreateData) => {
    return apiClient.post<SetDesign>('/templates/set-designs/', data);
  },

  // Update set design
  updateSetDesign: (id: string, data: SetDesignUpdateData) => {
    return apiClient.patch<SetDesign>(`/templates/set-designs/${id}/`, data);
  },

  // Delete set design
  deleteSetDesign: (id: string) => {
    return apiClient.delete(`/templates/set-designs/${id}/`);
  },

  // Upload preview file
  uploadPreview: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('preview_file', file);
    
    return apiClient.post(`/templates/set-designs/${id}/upload-preview/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Upload output file
  uploadOutput: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('output_file', file);
    
    return apiClient.post(`/templates/set-designs/${id}/upload-output/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Get preview
  getPreview: (id: string) => {
    return apiClient.get(`/templates/set-designs/${id}/preview/`, {
      responseType: 'blob',
    });
  },

  // Get output file
  getOutput: (id: string) => {
    return apiClient.get(`/templates/set-designs/${id}/output/`, {
      responseType: 'blob',
    });
  },

  // Generate preview (AI generation)
  generatePreview: (id: string) => {
    return apiClient.post(`/templates/set-designs/${id}/generate-preview/`);
  },

  // Generate output (AI generation)
  generateOutput: (id: string) => {
    return apiClient.post(`/templates/set-designs/${id}/generate-output/`);
  },

  // Get set design by order
  getByOrder: (orderId: string) => {
    return apiClient.get<SetDesign[]>(`/templates/set-designs/?order_id=${orderId}`);
  },

  // Get set design by template
  getByTemplate: (templateId: string) => {
    return apiClient.get<SetDesign[]>(`/templates/set-designs/?template_id=${templateId}`);
  },

  // Get assigned set designs
  getAssigned: (userId?: string) => {
    const url = userId 
      ? `/templates/set-designs/?assigned_to=${userId}`
      : '/templates/set-designs/?assigned_to=me';
    return apiClient.get<{
      results: SetDesign[];
      count: number;
    }>(url);
  },

  // Bulk operations
  bulkUpdate: (setDesignIds: string[], data: SetDesignUpdateData) => {
    return apiClient.patch('/templates/set-designs/bulk-update/', {
      set_design_ids: setDesignIds,
      data,
    });
  },

  bulkDelete: (setDesignIds: string[]) => {
    return apiClient.post('/templates/set-designs/bulk-delete/', {
      set_design_ids: setDesignIds,
    });
  },

  // Statistics
  getStats: () => {
    return apiClient.get<{
      total_set_designs: number;
      pending_set_designs: number;
      in_progress_set_designs: number;
      approved_set_designs: number;
      done_set_designs: number;
      set_designs_by_status: Array<{
        status: string;
        count: number;
      }>;
      recent_set_designs: SetDesign[];
    }>('/templates/set-designs/stats/');
  },

  // Search set designs
  search: (query: string, filters?: SetDesignFilters) => {
    const queryParams = new URLSearchParams();
    queryParams.append('q', query);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: SetDesign[];
      count: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/templates/set-designs/search/?${queryParams.toString()}`);
  },

};

export default setDesignApi;
