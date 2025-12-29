import { apiClient } from './client';
import { Customer, CustomerFormData, CustomerFilters } from '../../shared/types/customers.types';

export interface CustomerCreateData extends Omit<CustomerFormData, 'id'> {}
export interface CustomerUpdateData extends Partial<CustomerFormData> {
  id: string;
}

export interface CustomerSearchParams extends CustomerFilters {
  page?: number;
  pageSize?: number;
}

export const customersApi = {
  // Get all customers with pagination and filters
  getAll: (params?: {
    page?: number;
    page_size?: number;
    search?: string;
    city?: string;
    phone?: string;
    email?: string;
    created_after?: string;
    created_before?: string;
    ordering?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: Customer[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/customers/?${queryParams.toString()}`);
  },

  // Get customer by ID
  getById: (id: string) => {
    return apiClient.get<Customer>(`/customers/${id}/`);
  },

  // Create new customer
  create: (data: CustomerCreateData) => {
    return apiClient.post<Customer>('/customers/', data);
  },

  // Update customer
  update: (id: string, data: Partial<CustomerCreateData>) => {
    return apiClient.patch<Customer>(`/customers/${id}/`, data);
  },

  // Delete customer
  delete: (id: string) => {
    return apiClient.delete(`/customers/${id}/`);
  },

  // Search customers
  search: (params: CustomerSearchParams) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });
    return apiClient.get<{
      results: Customer[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/customers/search/?${queryParams.toString()}`);
  },

  // Get customer by phone
  getByPhone: (phone: string) => {
    return apiClient.get<Customer>(`/customers/by-phone/${phone}/`);
  },

  // Get customers by city
  getByCity: (city: string, page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: Customer[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/customers/by-city/${city}/?${params.toString()}`);
  },

  // Get customer orders
  getOrders: (customerId: string, page?: number, page_size?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (page_size) params.append('page_size', page_size.toString());
    return apiClient.get<{
      results: any[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/customers/${customerId}/orders/?${params.toString()}`);
  },

  // Get customer by phone (for quick search) - حذف تعریف تکراری

  // Get customer statistics
  getCustomerStats: (customerId: string) => {
    return apiClient.get(`/customers/${customerId}/stats/`);
  },

  // Update customer status
  updateStatus: (customerId: string, status: string) => {
    return apiClient.patch(`/customers/${customerId}/status/`, { status });
  },

  // Update customer priority
  updatePriority: (customerId: string, priority: string) => {
    return apiClient.patch(`/customers/${customerId}/priority/`, { priority });
  },

  // Add customer note
  addNote: (customerId: string, note: string) => {
    return apiClient.post(`/customers/${customerId}/notes/`, { note });
  },

  // Get customer notes
  getNotes: (customerId: string) => {
    return apiClient.get(`/customers/${customerId}/notes/`);
  },

  // Get customer statistics
  getStats: () => {
    return apiClient.get('/customers/stats/');
  },

  // Export customers
  export: (format: 'csv' | 'excel' = 'csv') => {
    return apiClient.get(`/customers/export/?format=${format}`, {
      responseType: 'blob',
    });
  },

  // Import customers
  import: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/customers/import/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Bulk operations
  bulkUpdate: (customerIds: string[], data: Partial<CustomerCreateData>) => {
    return apiClient.post('/customers/bulk-update/', {
      customer_ids: customerIds,
      data,
    });
  },

  bulkDelete: (customerIds: string[]) => {
    return apiClient.post('/customers/bulk-delete/', {
      customer_ids: customerIds,
    });
  },
};

export default customersApi;
