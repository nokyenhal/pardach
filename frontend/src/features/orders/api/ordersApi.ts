import apiClient from '../../../services/api/client';
import { Order, CreateOrderData, UpdateOrderData, OrderFilters } from '../../../shared/types';

export const ordersApi = {
  // Get all orders
  getOrders: async (filters?: OrderFilters) => {
    const response = await apiClient.get('/orders/', { params: filters });
    return response.data;
  },

  // Get order by ID
  getOrder: async (id: string) => {
    const response = await apiClient.get(`/orders/${id}/`);
    return response.data;
  },

  // Create new order
  createOrder: async (data: CreateOrderData) => {
    const response = await apiClient.post('/orders/', data);
    return response.data;
  },

  // Update order
  updateOrder: async (id: string, data: UpdateOrderData) => {
    const response = await apiClient.put(`/orders/${id}/`, data);
    return response.data;
  },

  // Delete order
  deleteOrder: async (id: string) => {
    await apiClient.delete(`/orders/${id}/`);
  },

  // Update order status
  updateOrderStatus: async (id: string, status: string) => {
    const response = await apiClient.post(`/orders/${id}/update_status/`, { status });
    return response.data;
  },

  // Assign to set designer
  assignToSetDesigner: async (id: string, designerId: string) => {
    const response = await apiClient.post(`/orders/${id}/assign_to_set_designer/`, { 
      designer_id: designerId 
    });
    return response.data;
  },

  // Get order sections
  getOrderSections: async (id: string) => {
    const response = await apiClient.get(`/orders/${id}/sections/`);
    return response.data;
  },

  // Add order section
  addOrderSection: async (id: string, sectionData: any) => {
    const response = await apiClient.post(`/orders/${id}/add_section/`, sectionData);
    return response.data;
  },

  // Get order size
  getOrderSize: async (id: string) => {
    const response = await apiClient.get(`/orders/${id}/size/`);
    return response.data;
  },

  // Set order size
  setOrderSize: async (id: string, sizeData: any) => {
    const response = await apiClient.post(`/orders/${id}/set_size/`, sizeData);
    return response.data;
  },

  // Upload set design file
  uploadSetDesign: async (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post(`/orders/${id}/upload_set_design/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get set designs
  getSetDesigns: async (id: string) => {
    const response = await apiClient.get(`/orders/${id}/set_designs/`);
    return response.data;
  },

  // Get order statistics
  getStats: async () => {
    const response = await apiClient.get('/orders/stats/');
    return response.data;
  },

  // Bulk update order status
  bulkUpdateStatus: async (orderIds: string[], status: string) => {
    const response = await apiClient.post('/orders/bulk-update-status/', {
      order_ids: orderIds,
      status
    });
    return response.data;
  },

  // Bulk assign orders
  bulkAssign: async (orderIds: string[], designerId: string) => {
    const response = await apiClient.post('/orders/bulk-assign/', {
      order_ids: orderIds,
      designer_id: designerId
    });
    return response.data;
  },
};
