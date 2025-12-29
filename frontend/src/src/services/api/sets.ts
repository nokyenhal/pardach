import { apiClient } from './client';

export interface SetDesign {
  id: string;
  user_template: string;
  user_template_detail?: {
    id: string;
    name: string;
    customer_name: string;
  };
  status: 'pending' | 'in_progress' | 'review' | 'approved' | 'done';
  status_display: string;
  output_file?: string;
  preview_image?: string;
  notes: string;
  created_at: string;
  updated_at: string;
  assignment?: SetAssignment;
  revisions?: SetDesignRevision[];
  bundles?: SetDesignFileBundle[];
}

export interface SetDesignRevision {
  id: string;
  set_design: string;
  note: string;
  created_at: string;
}

export interface SetDesignFileBundle {
  id: string;
  set_design: string;
  kind: 'print' | 'preview' | 'source';
  kind_display: string;
  file?: string;
  description: string;
  created_at: string;
}

export interface SetAssignment {
  id: string;
  set_design: string;
  assignee?: string;
  assignee_detail?: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  assigned_at: string;
  notes: string;
}

export interface SetDesignCreateData {
  user_template: string;
  status?: 'pending' | 'in_progress' | 'review' | 'approved' | 'done';
  notes?: string;
}

export interface SetDesignUpdateData extends Partial<SetDesignCreateData> {
  id: string;
}

export interface SetDesignSearchParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  user_template?: string;
  assignee?: string;
  ordering?: string;
}

export interface SetDesignRevisionCreateData {
  set_design: string;
  note: string;
}

export interface SetDesignFileBundleCreateData {
  set_design: string;
  kind: 'print' | 'preview' | 'source';
  file?: File;
  description: string;
}

export interface SetAssignmentCreateData {
  set_design: string;
  assignee?: string;
  notes?: string;
}

export const setsApi = {
  // SetDesign CRUD
  getAll: async (params?: SetDesignSearchParams): Promise<{ results: SetDesign[]; count: number; next?: string; previous?: string }> => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const response = await apiClient.get(`/templates/set-designs/?${queryParams.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<SetDesign> => {
    const response = await apiClient.get(`/templates/set-designs/${id}/`);
    return response.data;
  },

  create: async (data: SetDesignCreateData): Promise<SetDesign> => {
    const response = await apiClient.post('/templates/set-designs/', data);
    return response.data;
  },

  update: async (id: string, data: Partial<SetDesignCreateData>): Promise<SetDesign> => {
    const response = await apiClient.patch(`/templates/set-designs/${id}/`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/templates/set-designs/${id}/`);
  },

  // Status management
  updateStatus: async (id: string, status: string): Promise<SetDesign> => {
    const response = await apiClient.patch(`/templates/set-designs/${id}/status/`, { status });
    return response.data;
  },

  // File operations
  uploadOutputFile: async (id: string, file: File): Promise<SetDesign> => {
    const formData = new FormData();
    formData.append('output_file', file);
    const response = await apiClient.patch(`/templates/set-designs/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  uploadPreviewImage: async (id: string, file: File): Promise<SetDesign> => {
    const formData = new FormData();
    formData.append('preview_image', file);
    const response = await apiClient.patch(`/templates/set-designs/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Revisions
  getRevisions: async (setDesignId: string): Promise<SetDesignRevision[]> => {
    const response = await apiClient.get(`/templates/set-designs/${setDesignId}/revisions/`);
    return response.data;
  },

  createRevision: async (data: SetDesignRevisionCreateData): Promise<SetDesignRevision> => {
    const response = await apiClient.post('/templates/set-designs/revisions/', data);
    return response.data;
  },

  // File bundles
  getBundles: async (setDesignId: string): Promise<SetDesignFileBundle[]> => {
    const response = await apiClient.get(`/templates/set-designs/${setDesignId}/bundles/`);
    return response.data;
  },

  createBundle: async (data: SetDesignFileBundleCreateData): Promise<SetDesignFileBundle> => {
    const formData = new FormData();
    formData.append('set_design', data.set_design);
    formData.append('kind', data.kind);
    formData.append('description', data.description);
    if (data.file) {
      formData.append('file', data.file);
    }
    const response = await apiClient.post('/templates/set-designs/bundles/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteBundle: async (bundleId: string): Promise<void> => {
    await apiClient.delete(`/templates/set-designs/bundles/${bundleId}/`);
  },

  // Assignments
  getAssignment: async (setDesignId: string): Promise<SetAssignment | null> => {
    const response = await apiClient.get(`/templates/set-designs/${setDesignId}/assignment/`);
    return response.data;
  },

  createAssignment: async (data: SetAssignmentCreateData): Promise<SetAssignment> => {
    const response = await apiClient.post('/templates/set-designs/assignments/', data);
    return response.data;
  },

  updateAssignment: async (assignmentId: string, data: Partial<SetAssignmentCreateData>): Promise<SetAssignment> => {
    const response = await apiClient.patch(`/templates/set-designs/assignments/${assignmentId}/`, data);
    return response.data;
  },

  deleteAssignment: async (assignmentId: string): Promise<void> => {
    await apiClient.delete(`/templates/set-designs/assignments/${assignmentId}/`);
  },

  // Statistics
  getStats: async () => {
    const response = await apiClient.get('/templates/set-designs/stats/');
    return response.data;
  },

  // Search and filters
  search: async (params: SetDesignSearchParams): Promise<SetDesign[]> => {
    const response = await apiClient.get('/templates/set-designs/search/', { params });
    return response.data;
  },

  // Get by user template
  getByUserTemplate: async (userTemplateId: string): Promise<SetDesign[]> => {
    const response = await apiClient.get(`/templates/set-designs/by-user-template/${userTemplateId}/`);
    return response.data;
  },

  // Get by assignee
  getByAssignee: async (assigneeId: string): Promise<SetDesign[]> => {
    const response = await apiClient.get(`/templates/set-designs/by-assignee/${assigneeId}/`);
    return response.data;
  },

  // Bulk operations
  bulkUpdateStatus: async (setDesignIds: string[], status: string): Promise<void> => {
    await apiClient.post('/templates/set-designs/bulk-update-status/', {
      set_design_ids: setDesignIds,
      status,
    });
  },

  bulkAssign: async (setDesignIds: string[], assigneeId: string): Promise<void> => {
    await apiClient.post('/templates/set-designs/bulk-assign/', {
      set_design_ids: setDesignIds,
      assignee: assigneeId,
    });
  },
};

export default setsApi;