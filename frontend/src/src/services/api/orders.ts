import { apiClient } from './client';

// Import types from shared types
import {
  Order,
  OrderSection,
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderFilters,
  OrderStatus
} from '../../shared/types/orders.types';


export const ordersApi = {
  getOrders: (params?: OrderFilters) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: Order[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/orders/?${queryParams.toString()}`);
  },

  getOrder: (id: string) => {
    return apiClient.get<Order>(`/orders/${id}/`);
  },

  createOrder: (data: CreateOrderRequest) => {
    return apiClient.post<Order>('/orders/', data);
  },

  updateOrder: (id: string, data: UpdateOrderRequest) => {
    return apiClient.patch<Order>(`/orders/${id}/`, data);
  },

  deleteOrder: (id: string) => {
    return apiClient.delete(`/orders/${id}/`);
  },

  updateOrderStatus: (id: string, status: OrderStatus) => {
    return apiClient.patch<Order>(`/orders/${id}/status/`, { status });
  },

  assignOrder: (id: string, assignedTo: string) => {
    return apiClient.patch<Order>(`/orders/${id}/assign/`, { assigned_to: assignedTo });
  },

  // Order sections
  getOrderSections: (orderId: string) => {
    return apiClient.get<OrderSection[]>(`/orders/${orderId}/sections/`);
  },

  updateOrderSection: (orderId: string, sectionId: string, data: Partial<OrderSection>) => {
    return apiClient.patch<OrderSection>(`/orders/${orderId}/sections/${sectionId}/`, data);
  },

  // Statistics
  getOrderStats: () => {
    return apiClient.get('/orders/stats/');
  },

  // Bulk operations
  bulkUpdateStatus: (orderIds: string[], status: OrderStatus) => {
    return apiClient.post('/orders/bulk-update-status/', {
      order_ids: orderIds,
      status,
    });
  },

  bulkAssign: (orderIds: string[], assignedTo: string) => {
    return apiClient.post('/orders/bulk-assign/', {
      order_ids: orderIds,
      assigned_to: assignedTo,
    });
  },

  // Print locations
  getPrintLocations: () => {
    return apiClient.get('/orders/print-locations/');
  },

  // Assign designer
  assignDesigner: (orderId: string, designerId: string) => {
    return apiClient.post(`/orders/${orderId}/assign_designer/`, {
      designer_id: designerId,
    });
  },

  // Customer approval
  customerApproval: (orderId: string, approvalStatus: string, feedback?: string) => {
    return apiClient.post(`/orders/${orderId}/customer_approval/`, {
      approval_status: approvalStatus,
      feedback,
    });
  },

  // Upload final file
  uploadFinalFile: (orderId: string, file: File) => {
    const formData = new FormData();
    formData.append('final_file', file);
    return apiClient.post(`/orders/${orderId}/upload_final_file/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Set Design related APIs
  createSetDesign: (orderId: string, data: { template_id: string; measurements: Record<string, any> }) => {
    return apiClient.post(`/orders/${orderId}/create_set_design/`, data);
  },

  getSetDesignStatus: (orderId: string) => {
    return apiClient.get(`/orders/${orderId}/set_design_status/`);
  },

  updateSetDesignStatus: (orderId: string, data: { status: string; notes?: string }) => {
    return apiClient.post(`/orders/${orderId}/update_set_design_status/`, data);
  },

  createReorder: (orderId: string, data: { reason: string }) => {
    return apiClient.post<{ reorder_id: string }>(`/orders/${orderId}/create_reorder/`, data);
  },
};
