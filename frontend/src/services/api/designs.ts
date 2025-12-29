import { apiClient } from './client';

export interface Design {
  id: string;
  title: string;
  description?: string;
  design_type: string;
  status: string;
  thumbnail_url?: string;
  preview_url?: string;
  files: Array<{
    id: string;
    file_url: string;
    file_name: string;
    file_size: number;
    file_type: string;
    is_primary: boolean;
    created_at: string;
  }>;
  tags: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
  families: Array<{ id: string; name: string }>;
  suitable_locations: Array<{ id: string; name: string }>;
  is_featured: boolean;
  is_archived: boolean;
  is_public: boolean;
  views_count: number;
  downloads_count: number;
  notes?: string;
  created_by: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  created_at: string;
  updated_at: string;
}

export interface DesignCreateData {
  title: string;
  description?: string;
  design_type: string;
  status?: string;
  files: File[];
  tags?: string[];
  categories?: string[];
  families?: string[];
  suitable_locations?: string[];
  is_featured?: boolean;
  is_public?: boolean;
  notes?: string;
}

export interface DesignUpdateData {
  title?: string;
  description?: string;
  design_type?: string;
  status?: string;
  tags?: string[];
  categories?: string[];
  families?: string[];
  suitable_locations?: string[];
  is_featured?: boolean;
  is_archived?: boolean;
  is_public?: boolean;
  notes?: string;
}

export interface DesignFilters {
  search?: string;
  category?: string;
  family?: string;
  design_type?: string;
  status?: string;
  tags?: string[];
  is_featured?: boolean;
  is_archived?: boolean;
  is_public?: boolean;
  created_by?: string;
  created_after?: string;
  created_before?: string;
  page?: number;
  page_size?: number;
  ordering?: string;
}

export interface DesignStats {
  total_designs: number;
  featured_designs: number;
  archived_designs: number;
  public_designs: number;
  private_designs: number;
  total_size: number;
  average_price: number;
  designs_by_category: Array<{
    category: string;
    count: number;
  }>;
  designs_by_family: Array<{
    family: string;
    count: number;
  }>;
  recent_designs: Design[];
}

export const designsApi = {
  // Get designs with filters
  getDesigns: (filters?: DesignFilters) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => queryParams.append(key, v.toString()));
          } else {
            queryParams.append(key, value.toString());
          }
        }
      });
    }
    return apiClient.get<{
      results: Design[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/designs/?${queryParams.toString()}`);
  },

  // Get single design
  getDesign: (id: string) => {
    return apiClient.get<Design>(`/designs/${id}/`);
  },

  // Create design
  createDesign: (formData: FormData) => {
    return apiClient.post<Design>('/designs/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Update design
  updateDesign: (id: string, formData: FormData) => {
    return apiClient.patch<Design>(`/designs/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Delete design
  deleteDesign: (id: string) => {
    return apiClient.delete(`/designs/${id}/`);
  },

  // Bulk upload designs
  batchUpload: (formData: FormData) => {
    return apiClient.post<{
      created_ids: number[];
      skipped: string[];
      errors?: {
        [fileName: string]: {
          error: string;
          traceback?: string;
        };
      };
      family?: number | null;
      categories: number[];
      tags: number[];
    }>('/designs/designs/batch-upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Get featured designs
  getFeatured: (page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: Design[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/designs/featured/?${params.toString()}`);
  },

  // Get archived designs
  getArchived: (page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: Design[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/designs/archived/?${params.toString()}`);
  },

  // Get designs by category
  getByCategory: (categoryId: string, page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: Design[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/designs/category/${categoryId}/?${params.toString()}`);
  },

  // Get designs by family
  getByFamily: (familyId: string, page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: Design[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/designs/family/${familyId}/?${params.toString()}`);
  },

  // Search designs
  searchDesigns: (query: string, filters?: Omit<DesignFilters, 'search'>) => {
    const queryParams = new URLSearchParams();
    queryParams.append('search', query);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => queryParams.append(key, v.toString()));
          } else {
            queryParams.append(key, value.toString());
          }
        }
      });
    }
    return apiClient.get<{
      results: Design[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/designs/search/?${queryParams.toString()}`);
  },

  // Bulk operations
  bulkUpdate: (designIds: string[], data: DesignUpdateData) => {
    return apiClient.patch('/designs/bulk-update/', {
      design_ids: designIds,
      data,
    });
  },

  bulkDelete: (designIds: string[]) => {
    return apiClient.post('/designs/bulk-delete/', {
      design_ids: designIds,
    });
  },

  bulkArchive: (designIds: string[]) => {
    return apiClient.post('/designs/bulk-archive/', {
      design_ids: designIds,
    });
  },

  bulkUnarchive: (designIds: string[]) => {
    return apiClient.post('/designs/bulk-unarchive/', {
      design_ids: designIds,
    });
  },

  // File operations
  downloadDesign: (id: string) => {
    return apiClient.get(`/designs/${id}/download/`, {
      responseType: 'blob',
    });
  },

  getThumbnail: (id: string) => {
    return apiClient.get(`/designs/${id}/thumbnail/`, {
      responseType: 'blob',
    });
  },

  getPreview: (id: string) => {
    return apiClient.get(`/designs/${id}/preview/`, {
      responseType: 'blob',
    });
  },

  // Statistics
  getStats: () => {
    return apiClient.get<DesignStats>('/designs/stats/');
  },

  // Duplicate design
  duplicateDesign: (id: string, newTitle?: string) => {
    return apiClient.post<Design>(`/designs/${id}/duplicate/`, {
      title: newTitle,
    });
  },

  // Move to family
  moveToFamily: (id: string, familyId: string) => {
    return apiClient.post(`/designs/${id}/move-to-family/`, {
      family_id: familyId,
    });
  },

  // Remove from family
  removeFromFamily: (id: string) => {
    return apiClient.post(`/designs/${id}/remove-from-family/`);
  },


  // Check duplicate file
  checkDuplicate: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<{ is_duplicate: boolean; existing_design?: any; file_hash: string }>(
      '/designs/check-duplicate/',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
  },

  // Delete design file
  deleteDesignFile: (designId: string, fileId: string) => {
    return apiClient.delete(`/designs/${designId}/files/${fileId}/`);
  },

  // Update design file
  updateDesignFile: (designId: string, fileId: string, data: { is_primary?: boolean; description?: string }) => {
    return apiClient.patch(`/designs/${designId}/files/${fileId}/`, data);
  },

  // Design Tasks
  getDesignTasks: (filters?: { status?: string; designer_id?: string; priority?: string }) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: any[];
      count: number;
    }>(`/designs/tasks/?${queryParams.toString()}`);
  },

  getDesignTask: (taskId: string) => {
    return apiClient.get(`/designs/tasks/${taskId}/`);
  },

  updateDesignTaskStatus: (taskId: string, data: { status: string; notes?: string }) => {
    return apiClient.patch(`/designs/tasks/${taskId}/`, data);
  },

  uploadDesignFile: (taskId: string, file: File, description?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (description) formData.append('description', description);
    
    return apiClient.post(`/designs/tasks/${taskId}/files/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  deleteDesignTaskFile: (taskId: string, fileId: string) => {
    return apiClient.delete(`/designs/tasks/${taskId}/files/${fileId}/`);
  },
};