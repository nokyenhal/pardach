import { apiClient } from './client';

export interface Template {
  id: string;
  slug: string;
  title: string;
  description?: string;
  preview: string;
  is_published: boolean;
  base_price: number;
  created_at: string;
  updated_at: string;
  sections: TemplateSection[];
  created_by: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
  };
}

export interface TemplateSection {
  id: string;
  template: string;
  name: string;
  description?: string;
  order: number;
  is_required: boolean;
  specifications: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface TemplateCreateData {
  title: string;
  description?: string;
  preview: File;
  base_price: number;
  is_published?: boolean;
  sections: Array<{
    name: string;
    description?: string;
    order: number;
    is_required?: boolean;
    specifications: Record<string, any>;
  }>;
}

export interface TemplateUpdateData {
  title?: string;
  description?: string;
  preview?: File;
  base_price?: number;
  is_published?: boolean;
  sections?: Array<{
    id?: string;
    name: string;
    description?: string;
    order: number;
    is_required?: boolean;
    specifications: Record<string, any>;
  }>;
}

export interface TemplateFilters {
  search?: string;
  is_published?: boolean;
  created_by?: string;
  price_min?: number;
  price_max?: number;
  created_after?: string;
  created_before?: string;
  page?: number;
  page_size?: number;
  ordering?: string;
}

export interface TemplateStats {
  total_templates: number;
  published_templates: number;
  draft_templates: number;
  average_price: number;
  total_sections: number;
  templates_by_creator: Array<{
    creator: string;
    count: number;
  }>;
  recent_templates: Template[];
}

export const templatesApi = {
  // Get templates with filters
  getTemplates: (filters?: TemplateFilters) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: Template[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/templates/?${queryParams.toString()}`);
  },

  // Get single template
  getTemplate: (id: string) => {
    return apiClient.get<Template>(`/templates/${id}/`);
  },

  // Get template by slug
  getTemplateBySlug: (slug: string) => {
    return apiClient.get<Template>(`/templates/slug/${slug}/`);
  },

  // Create template
  createTemplate: (data: TemplateCreateData) => {
    const formData = new FormData();
    formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    formData.append('preview', data.preview);
    formData.append('base_price', data.base_price.toString());
    if (data.is_published !== undefined) formData.append('is_published', data.is_published.toString());
    
    data.sections.forEach((section, index) => {
      formData.append(`sections[${index}].name`, section.name);
      if (section.description) formData.append(`sections[${index}].description`, section.description);
      formData.append(`sections[${index}].order`, section.order.toString());
      if (section.is_required !== undefined) formData.append(`sections[${index}].is_required`, section.is_required.toString());
      formData.append(`sections[${index}].specifications`, JSON.stringify(section.specifications));
    });

    return apiClient.post<Template>('/templates/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Update template
  updateTemplate: (id: string, data: TemplateUpdateData) => {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.preview) formData.append('preview', data.preview);
    if (data.base_price !== undefined) formData.append('base_price', data.base_price.toString());
    if (data.is_published !== undefined) formData.append('is_published', data.is_published.toString());
    
    if (data.sections) {
      data.sections.forEach((section, index) => {
        if (section.id) formData.append(`sections[${index}].id`, section.id);
        formData.append(`sections[${index}].name`, section.name);
        if (section.description) formData.append(`sections[${index}].description`, section.description);
        formData.append(`sections[${index}].order`, section.order.toString());
        if (section.is_required !== undefined) formData.append(`sections[${index}].is_required`, section.is_required.toString());
        formData.append(`sections[${index}].specifications`, JSON.stringify(section.specifications));
      });
    }

    return apiClient.patch<Template>(`/templates/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Delete template
  deleteTemplate: (id: string) => {
    return apiClient.delete(`/templates/${id}/`);
  },

  // Publish template
  publishTemplate: (id: string) => {
    return apiClient.post<Template>(`/templates/${id}/publish/`);
  },

  // Unpublish template
  unpublishTemplate: (id: string) => {
    return apiClient.post<Template>(`/templates/${id}/unpublish/`);
  },

  // Duplicate template
  duplicateTemplate: (id: string, newTitle?: string) => {
    return apiClient.post<Template>(`/templates/${id}/duplicate/`, {
      title: newTitle,
    });
  },

  // Get template sections
  getTemplateSections: (templateId: string) => {
    return apiClient.get<TemplateSection[]>(`/templates/${templateId}/sections/`);
  },

  // Create template section
  createTemplateSection: (templateId: string, data: Omit<TemplateSection, 'id' | 'template' | 'created_at' | 'updated_at'>) => {
    return apiClient.post<TemplateSection>(`/templates/${templateId}/sections/`, data);
  },

  // Update template section
  updateTemplateSection: (templateId: string, sectionId: string, data: Partial<TemplateSection>) => {
    return apiClient.patch<TemplateSection>(`/templates/${templateId}/sections/${sectionId}/`, data);
  },

  // Delete template section
  deleteTemplateSection: (templateId: string, sectionId: string) => {
    return apiClient.delete(`/templates/${templateId}/sections/${sectionId}/`);
  },

  // Search templates
  searchTemplates: (query: string, filters?: Omit<TemplateFilters, 'search'>) => {
    const queryParams = new URLSearchParams();
    queryParams.append('search', query);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: Template[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/templates/search/?${queryParams.toString()}`);
  },

  // Get published templates
  getPublishedTemplates: (page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: Template[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/templates/published/?${params.toString()}`);
  },

  // Get template preview
  getTemplatePreview: (id: string) => {
    return apiClient.get(`/templates/${id}/preview/`, {
      responseType: 'blob',
    });
  },

  // Get template thumbnail
  getTemplateThumbnail: (id: string) => {
    return apiClient.get(`/templates/${id}/thumbnail/`, {
      responseType: 'blob',
    });
  },

  // Statistics
  getTemplateStats: () => {
    return apiClient.get<TemplateStats>('/templates/stats/');
  },

  // Bulk operations
  bulkPublish: (templateIds: string[]) => {
    return apiClient.post('/templates/bulk-publish/', {
      template_ids: templateIds,
    });
  },

  bulkUnpublish: (templateIds: string[]) => {
    return apiClient.post('/templates/bulk-unpublish/', {
      template_ids: templateIds,
    });
  },

  bulkDelete: (templateIds: string[]) => {
    return apiClient.post('/templates/bulk-delete/', {
      template_ids: templateIds,
    });
  },
};
