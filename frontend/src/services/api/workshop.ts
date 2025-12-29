import { apiClient } from './client';
import {
  WorkOrder,
  Task,
  PrintProcess,
  TaskFile,
  TaskReport,
  WorkshopStaff,
  Business,
  CreateWorkOrderRequest,
  UpdateWorkOrderRequest,
  CreateTaskRequest,
  UpdateTaskRequest
} from '../../shared/types/workshop.types';

export const workshopApi = {
  // Work Orders
  getWorkOrders: (params?: {
    page?: number;
    page_size?: number;
    status?: string;
    section?: string;
    assigned_to?: string;
    search?: string;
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
      results: WorkOrder[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/workshop/work-orders/?${queryParams.toString()}`);
  },

  getWorkOrder: (id: string) => {
    return apiClient.get<WorkOrder>(`/workshop/work-orders/${id}/`);
  },

  createWorkOrder: (data: CreateWorkOrderRequest) => {
    return apiClient.post<WorkOrder>('/workshop/work-orders/', data);
  },

  updateWorkOrder: (id: string, data: UpdateWorkOrderRequest) => {
    return apiClient.patch<WorkOrder>(`/workshop/work-orders/${id}/`, data);
  },

  deleteWorkOrder: (id: string) => {
    return apiClient.delete(`/workshop/work-orders/${id}/`);
  },

  // Work Order Actions
  markAsPrinted: (id: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/mark-as-printed/`);
  },

  markAsDelivered: (id: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/mark-as-delivered/`);
  },

  startProduction: (id: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/start-production/`);
  },

  // Tasks
  getTasks: (params?: {
    page?: number;
    page_size?: number;
    work_order?: string;
    status?: string;
    assigned_to?: string;
    section?: string;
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
      results: Task[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/workshop/tasks/?${queryParams.toString()}`);
  },

  getTasksByWorkOrder: (workOrderId: string) => {
    return apiClient.get<Task[]>(`/workshop/tasks/?work_order=${workOrderId}`);
  },

  getTask: (id: string) => {
    return apiClient.get<Task>(`/workshop/tasks/${id}/`);
  },

  createTask: (data: CreateTaskRequest) => {
    return apiClient.post<Task>('/workshop/tasks/', data);
  },

  updateTask: (id: string, data: UpdateTaskRequest) => {
    return apiClient.patch<Task>(`/workshop/tasks/${id}/`, data);
  },

  deleteTask: (id: string) => {
    return apiClient.delete(`/workshop/tasks/${id}/`);
  },

  // Task queries/actions
  getActiveTasks: () => {
    return apiClient.get<Task[]>(`/workshop/work-orders/active-tasks/`);
  },

  getWorkOrderTasks: (workOrderId: string) => {
    return apiClient.get<Task[]>(`/workshop/work-orders/${workOrderId}/tasks/`);
  },

  markTaskCompleted: (id: string) => {
    return apiClient.post(`/workshop/tasks/${id}/mark-completed/`);
  },

  startTask: (id: string) => {
    return apiClient.post(`/workshop/tasks/${id}/start-task/`);
  },

  // Print Processes (Note: These endpoints may not be implemented yet in backend)
  getPrintProcesses: (workOrderId: string) => {
    return apiClient.get<PrintProcess[]>(`/workshop/processes/?work_order=${workOrderId}`);
  },

  getPrintProcess: (id: string) => {
    return apiClient.get<PrintProcess>(`/workshop/processes/${id}/`);
  },

  startProcess: (id: string) => {
    return apiClient.post(`/workshop/processes/${id}/start/`);
  },

  completeProcess: (id: string) => {
    return apiClient.post(`/workshop/processes/${id}/complete/`);
  },

  failPrintProcess: (id: string, reason?: string) => {
    return apiClient.post(`/workshop/processes/${id}/fail/`, reason ? { reason } : {});
  },

  // Task Files
  getTaskFiles: (taskId: string) => {
    return apiClient.get<TaskFile[]>(`/workshop/task-files/?task=${taskId}`);
  },

  uploadTaskFile: (taskId: string, file: File, fileType: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_type', fileType);
    formData.append('task', taskId);

    return apiClient.post<TaskFile>('/workshop/task-files/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  deleteTaskFile: (id: string) => {
    return apiClient.delete(`/workshop/task-files/${id}/`);
  },

  // Task Reports
  getTaskReports: (taskId: string) => {
    return apiClient.get<TaskReport[]>(`/workshop/task-reports/?task=${taskId}`);
  },

  createTaskReport: (taskId: string, data: Partial<TaskReport>) => {
    return apiClient.post<TaskReport>('/workshop/task-reports/', {
      ...data,
      task: taskId,
    });
  },

  updateTaskReport: (id: string, data: Partial<TaskReport>) => {
    return apiClient.patch<TaskReport>(`/workshop/task-reports/${id}/`, data);
  },

  deleteTaskReport: (id: string) => {
    return apiClient.delete(`/workshop/task-reports/${id}/`);
  },

  // Workshop Staff
  getWorkshopStaff: (workshopId?: string) => {
    const url = workshopId
      ? `/workshop/workshops/${workshopId}/staff/`
      : '/workshop/staff/';
    return apiClient.get<WorkshopStaff[]>(url);
  },

  // Business
  getBusinesses: () => {
    return apiClient.get<Business[]>('/workshop/businesses/');
  },

  getBusiness: (id: string) => {
    return apiClient.get<Business>(`/workshop/businesses/${id}/`);
  },

  // Statistics
  getStats: () => {
    return apiClient.get<{
      total_work_orders: number;
      pending_work_orders: number;
      in_progress_work_orders: number;
      completed_work_orders: number;
      total_tasks: number;
      completed_tasks: number;
      pending_tasks: number;
      work_orders_by_status: Array<{
        status: string;
        count: number;
      }>;
      recent_work_orders: WorkOrder[];
    }>('/workshop/stats/');
  },

  // Bulk operations
  bulkUpdateWorkOrders: (workOrderIds: string[], data: Partial<WorkOrder>) => {
    return apiClient.patch('/workshop/work-orders/bulk-update/', {
      work_order_ids: workOrderIds,
      data,
    });
  },

  bulkAssignTasks: (taskIds: string[], assignedTo: string) => {
    return apiClient.post('/workshop/tasks/bulk-assign/', {
      task_ids: taskIds,
      assigned_to: assignedTo,
    });
  },

  // Additional Work Order Actions
  assignWorkOrder: (id: string, assignedTo: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/assign/`, { assigned_to: assignedTo });
  },

  startWorkOrder: (id: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/start/`);
  },

  completeWorkOrder: (id: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/complete/`);
  },

  cancelWorkOrder: (id: string, reason?: string) => {
    return apiClient.post(`/workshop/work-orders/${id}/cancel/`, reason ? { reason } : {});
  },

  // Additional Task Actions
  assignTask: (id: string, assignedTo: string) => {
    return apiClient.post(`/workshop/tasks/${id}/assign/`, { assigned_to: assignedTo });
  },

  completeTask: (id: string, actualHours?: number) => {
    return apiClient.post(`/workshop/tasks/${id}/complete/`, actualHours ? { actual_hours: actualHours } : {});
  },

  failTask: (id: string, reason?: string) => {
    return apiClient.post(`/workshop/tasks/${id}/fail/`, reason ? { reason } : {});
  },

  // Workshops CRUD
  getWorkshops: () => {
    return apiClient.get<any[]>(`/workshop/workshops/`);
  },

  getWorkshop: (id: string) => {
    return apiClient.get<any>(`/workshop/workshops/${id}/`);
  },

  createWorkshop: (data: any) => {
    return apiClient.post<any>('/workshop/workshops/', data);
  },

  updateWorkshop: (id: string, data: any) => {
    return apiClient.patch<any>(`/workshop/workshops/${id}/`, data);
  },

  deleteWorkshop: (id: string) => {
    return apiClient.delete(`/workshop/workshops/${id}/`);
  },

  // Workshop Staff Management
  addWorkshopStaff: (workshopId: string, data: { user: string; role: string }) => {
    return apiClient.post(`/workshop/workshops/${workshopId}/staff/`, data);
  },

  updateWorkshopStaff: (id: string, data: any) => {
    return apiClient.patch(`/workshop/staff/${id}/`, data);
  },

  removeWorkshopStaff: (id: string) => {
    return apiClient.delete(`/workshop/staff/${id}/`);
  },

  // Customers
  getCustomers: (workshopId: string) => {
    return apiClient.get<any[]>(`/workshop/workshops/${workshopId}/customers/`);
  },

  getCustomer: (id: string) => {
    return apiClient.get<any>(`/workshop/customers/${id}/`);
  },

  createCustomer: (workshopId: string, data: any) => {
    return apiClient.post(`/workshop/workshops/${workshopId}/customers/`, data);
  },

  updateCustomer: (id: string, data: any) => {
    return apiClient.patch(`/workshop/customers/${id}/`, data);
  },

  deleteCustomer: (id: string) => {
    return apiClient.delete(`/workshop/customers/${id}/`);
  },

  // Print Processes CRUD
  createPrintProcess: (data: Partial<PrintProcess>) => {
    return apiClient.post<PrintProcess>('/workshop/processes/', data);
  },

  updatePrintProcess: (id: string, data: Partial<PrintProcess>) => {
    return apiClient.patch<PrintProcess>(`/workshop/processes/${id}/`, data);
  },

  deletePrintProcess: (id: string) => {
    return apiClient.delete(`/workshop/processes/${id}/`);
  },

  startPrintProcess: (id: string) => {
    return apiClient.post(`/workshop/processes/${id}/start/`);
  },

  completePrintProcess: (id: string) => {
    return apiClient.post(`/workshop/processes/${id}/complete/`);
  },

  // Statistics
  getWorkshopStats: (workshopId: string, params?: any) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<any>(`/workshop/workshops/${workshopId}/stats/?${queryParams.toString()}`);
  },

  getDashboardData: (workshopId: string) => {
    return apiClient.get<any>(`/workshop/workshops/${workshopId}/dashboard/`);
  },
};

export default workshopApi;