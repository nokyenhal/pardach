import { apiClient } from './client';

export interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
  designs_count?: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  designs_count?: number;
}

export interface Family {
  id: string;
  name: string;
  description: string;
  color: string;
  icon?: string;
  created_at: string;
  updated_at: string;
  designs_count?: number;
}

export interface CatalogMeta {
  tags: Tag[];
  categories: Category[];
  families: Family[];
}

export interface TagCreateData {
  name: string;
}

export interface CategoryCreateData {
  name: string;
  description: string;
}

export interface FamilyCreateData {
  name: string;
  description: string;
  color: string;
  icon?: string;
}

export const catalogMetaApi = {
  // Get all catalog metadata
  getAll: async (): Promise<CatalogMeta> => {
    const response = await apiClient.get('/designs/');
    return response.data;
  },

  // Tags
  getTags: async (): Promise<Tag[]> => {
    const response = await apiClient.get('/designs/tags/');
    return response.data;
  },

  createTag: async (data: TagCreateData): Promise<Tag> => {
    const response = await apiClient.post('/designs/tags/', data);
    return response.data;
  },

  updateTag: async (id: string, data: Partial<TagCreateData>): Promise<Tag> => {
    const response = await apiClient.put(`/designs/tags/${id}/`, data);
    return response.data;
  },

  deleteTag: async (id: string): Promise<void> => {
    await apiClient.delete(`/designs/tags/${id}/`);
  },

  // Categories
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get('/designs/categories/');
    return response.data;
  },

  createCategory: async (data: CategoryCreateData): Promise<Category> => {
    const response = await apiClient.post('/designs/categories/', data);
    return response.data;
  },

  updateCategory: async (id: string, data: Partial<CategoryCreateData>): Promise<Category> => {
    const response = await apiClient.put(`/designs/categories/${id}/`, data);
    return response.data;
  },

  deleteCategory: async (id: string): Promise<void> => {
    await apiClient.delete(`/designs/categories/${id}/`);
  },

  // Families
  getFamilies: async (): Promise<Family[]> => {
    const response = await apiClient.get('/designs/families/');
    return response.data;
  },

  createFamily: async (data: FamilyCreateData): Promise<Family> => {
    const response = await apiClient.post('/designs/families/', data);
    return response.data;
  },

  updateFamily: async (id: string, data: Partial<FamilyCreateData>): Promise<Family> => {
    const response = await apiClient.put(`/designs/families/${id}/`, data);
    return response.data;
  },

  deleteFamily: async (id: string): Promise<void> => {
    await apiClient.delete(`/designs/families/${id}/`);
  },

  // Get family by ID
  getFamilyById: async (id: string): Promise<Family> => {
    const response = await apiClient.get(`/designs/families/${id}/`);
    return response.data;
  },

  // Get designs by family
  getDesignsByFamily: async (familyId: string) => {
    const response = await apiClient.get(`/designs/families/${familyId}/designs/`);
    return response.data;
  },

  // Search families
  searchFamilies: async (query: string): Promise<Family[]> => {
    const response = await apiClient.get('/designs/families/search/', {
      params: { query }
    });
    return response.data;
  },

  // Get statistics
  getStats: async () => {
    const response = await apiClient.get('/designs/stats/');
    return response.data;
  }
};

export default catalogMetaApi;
