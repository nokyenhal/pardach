import { apiClient } from './client';
import { Size, SizeFormData, SizeFilters } from '../../shared/types/sizes.types';

export interface SizeCreateData extends SizeFormData {}
export interface SizeUpdateData extends Partial<SizeFormData> {
  id: string;
}

export interface SizeSearchParams extends SizeFilters {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
  ordering?: string;
}

export interface SizeCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  sizesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SizeRule {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  unit: 'mm' | 'cm' | 'inch';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SizeCategoryCreateData {
  name: string;
  description: string;
  isActive?: boolean;
}

export interface SizeCategoryUpdateData extends Partial<SizeCategoryCreateData> {
  id: string;
}

export interface SizeRuleCreateData {
  name: string;
  description: string;
  categoryId: string;
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  unit: 'mm' | 'cm' | 'inch';
  isActive?: boolean;
}

export interface SizeRuleUpdateData extends Partial<SizeRuleCreateData> {
  id: string;
}

export const sizesApi = {
  // Sizes
  getAll: async (params?: SizeSearchParams): Promise<{ results: Size[]; count: number; next?: string; previous?: string }> => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const response = await apiClient.get(`/templates/sizes/size-categories/?${queryParams.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<Size> => {
    const response = await apiClient.get(`/templates/sizes/size-categories/${id}/`);
    return response.data;
  },

  create: async (data: SizeCreateData): Promise<Size> => {
    const response = await apiClient.post('/templates/sizes/size-categories/', data);
    return response.data;
  },

  update: async (id: string, data: Partial<SizeCreateData>): Promise<Size> => {
    const response = await apiClient.patch(`/templates/sizes/size-categories/${id}/`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/templates/sizes/size-categories/${id}/`);
  },

  search: async (params: SizeSearchParams): Promise<Size[]> => {
    const response = await apiClient.get('/templates/sizes/size-categories/search/', { params });
    return response.data;
  },

  getByCategory: async (category: string): Promise<Size[]> => {
    const response = await apiClient.get(`/templates/sizes/size-categories/by-category/${category}/`);
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get('/templates/sizes/size-categories/stats/');
    return response.data;
  },

  duplicate: async (id: string, newName?: string): Promise<Size> => {
    const response = await apiClient.post(`/templates/sizes/size-categories/${id}/duplicate/`, {
      newName: newName || undefined
    });
    return response.data;
  },

  // Categories
  getCategories: async (): Promise<SizeCategory[]> => {
    const response = await apiClient.get('/templates/sizes/size-categories/');
    return response.data;
  },

  getCategory: async (id: string): Promise<SizeCategory> => {
    const response = await apiClient.get(`/templates/sizes/size-categories/${id}/`);
    return response.data;
  },

  createCategory: async (data: SizeCategoryCreateData): Promise<SizeCategory> => {
    const response = await apiClient.post('/templates/sizes/size-categories/', data);
    return response.data;
  },

  updateCategory: async (id: string, data: Partial<SizeCategoryCreateData>): Promise<SizeCategory> => {
    const response = await apiClient.patch(`/templates/sizes/size-categories/${id}/`, data);
    return response.data;
  },

  deleteCategory: async (id: string): Promise<void> => {
    await apiClient.delete(`/templates/sizes/size-categories/${id}/`);
  },

  // Rules
  getRules: async (): Promise<SizeRule[]> => {
    const response = await apiClient.get('/templates/sizes/size-validation-rules/');
    return response.data;
  },

  getRule: async (id: string): Promise<SizeRule> => {
    const response = await apiClient.get(`/templates/sizes/size-validation-rules/${id}/`);
    return response.data;
  },

  createRule: async (data: SizeRuleCreateData): Promise<SizeRule> => {
    const response = await apiClient.post('/templates/sizes/size-validation-rules/', data);
    return response.data;
  },

  updateRule: async (id: string, data: Partial<SizeRuleCreateData>): Promise<SizeRule> => {
    const response = await apiClient.patch(`/templates/sizes/size-validation-rules/${id}/`, data);
    return response.data;
  },

  deleteRule: async (id: string): Promise<void> => {
    await apiClient.delete(`/templates/sizes/size-validation-rules/${id}/`);
  },

  // Validation
  validateSize: async (data: SizeCreateData): Promise<{ isValid: boolean; errors: string[] }> => {
    const response = await apiClient.post('/templates/sizes/size-validation-rules/validate/', data);
    return response.data;
  }
};

export default sizesApi;
