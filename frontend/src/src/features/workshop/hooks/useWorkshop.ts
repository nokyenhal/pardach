import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workshopApi } from '../../../services/api/workshop';
import { 
  WorkOrder,
  Task,
  PrintProcess,
  WorkOrderFilters,
  TaskFilters,
  CreateWorkOrderRequest,
  UpdateWorkOrderRequest,
  CreateTaskRequest,
  UpdateTaskRequest,
  CreatePrintProcessRequest,
  UpdatePrintProcessRequest
} from '../../../shared/types/workshop.types';
type PrintProcessFilters = {
  work_order?: string;
  status?: string;
  page?: number;
  page_size?: number;
};

// Work Orders Hooks
export const useWorkOrders = (filters?: WorkOrderFilters) => {
  return useQuery({
    queryKey: ['work-orders', filters],
    queryFn: () => workshopApi.getWorkOrders(filters),
  });
};

export const useWorkOrder = (id: string) => {
  return useQuery({
    queryKey: ['work-orders', id],
    queryFn: () => workshopApi.getWorkOrder(id),
    enabled: !!id,
  });
};

export const useCreateWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateWorkOrderRequest) => workshopApi.createWorkOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useUpdateWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & UpdateWorkOrderRequest) => 
      workshopApi.updateWorkOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useDeleteWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteWorkOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useAssignWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, assignedTo }: { id: string; assignedTo: string }) => 
      workshopApi.assignWorkOrder(id, assignedTo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useStartWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.startWorkOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useCompleteWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.completeWorkOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useCancelWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => 
      workshopApi.cancelWorkOrder(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

// Tasks Hooks
export const useTasks = (filters?: TaskFilters) => {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => workshopApi.getTasks(filters),
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: ['tasks', id],
    queryFn: () => workshopApi.getTask(id),
    enabled: !!id,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateTaskRequest) => workshopApi.createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & UpdateTaskRequest) => 
      workshopApi.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useAssignTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, assignedTo }: { id: string; assignedTo: string }) => 
      workshopApi.assignTask(id, assignedTo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useStartTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.startTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useCompleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, actualHours }: { id: string; actualHours?: number }) => 
      workshopApi.completeTask(id, actualHours),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useFailTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => 
      workshopApi.failTask(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

// Workshop Hooks
export const useWorkshops = () => {
  return useQuery({
    queryKey: ['workshops'],
    queryFn: () => workshopApi.getWorkshops(),
  });
};

export const useWorkshop = (id: string) => {
  return useQuery({
    queryKey: ['workshops', id],
    queryFn: () => workshopApi.getWorkshop(id),
    enabled: !!id,
  });
};

export const useCreateWorkshop = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      business: string;
      name: string;
      description?: string;
      address?: string;
      phone?: string;
      email?: string;
    }) => workshopApi.createWorkshop(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops'] });
    },
  });
};

export const useUpdateWorkshop = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => 
      workshopApi.updateWorkshop(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops'] });
    },
  });
};

export const useDeleteWorkshop = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteWorkshop(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops'] });
    },
  });
};

export const useWorkshopStaff = (workshopId: string) => {
  return useQuery({
    queryKey: ['workshops', workshopId, 'staff'],
    queryFn: () => workshopApi.getWorkshopStaff(workshopId),
    enabled: !!workshopId,
  });
};

export const useAddWorkshopStaff = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ workshopId, ...data }: { workshopId: string } & { user: string; role: string }) => 
      workshopApi.addWorkshopStaff(workshopId, data),
    onSuccess: (_, { workshopId }) => {
      queryClient.invalidateQueries({ queryKey: ['workshops', workshopId, 'staff'] });
    },
  });
};

export const useUpdateWorkshopStaff = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => 
      workshopApi.updateWorkshopStaff(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops'] });
    },
  });
};

export const useRemoveWorkshopStaff = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.removeWorkshopStaff(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops'] });
    },
  });
};

// Customer Hooks
export const useCustomers = (workshopId: string) => {
  return useQuery({
    queryKey: ['customers', workshopId],
    queryFn: () => workshopApi.getCustomers(workshopId),
    enabled: !!workshopId,
  });
};

export const useCustomer = (id: string) => {
  return useQuery({
    queryKey: ['customers', id],
    queryFn: () => workshopApi.getCustomer(id),
    enabled: !!id,
  });
};

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ workshopId, ...data }: { workshopId: string } & {
      name: string;
      phone?: string;
      email?: string;
      address?: string;
      notes?: string;
    }) => workshopApi.createCustomer(workshopId, data),
    onSuccess: (_, { workshopId }) => {
      queryClient.invalidateQueries({ queryKey: ['customers', workshopId] });
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => 
      workshopApi.updateCustomer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};

// Print Process Hooks
export const usePrintProcesses = (filters?: PrintProcessFilters) => {
  return useQuery({
    queryKey: ['print-processes', filters],
    queryFn: () => {
      const workOrderId = filters?.work_order || '';
      return workshopApi.getPrintProcesses(workOrderId);
    },
    enabled: !!filters?.work_order,
  });
};

export const usePrintProcess = (id: string) => {
  return useQuery({
    queryKey: ['print-processes', id],
    queryFn: () => workshopApi.getPrintProcess(id),
    enabled: !!id,
  });
};

export const useCreatePrintProcess = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePrintProcessRequest) => workshopApi.createPrintProcess(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-processes'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useUpdatePrintProcess = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & UpdatePrintProcessRequest) => 
      workshopApi.updatePrintProcess(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-processes'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useDeletePrintProcess = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deletePrintProcess(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-processes'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useStartPrintProcess = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.startPrintProcess(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-processes'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useCompletePrintProcess = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.completePrintProcess(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-processes'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

export const useFailPrintProcess = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => 
      workshopApi.failPrintProcess(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-processes'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
  });
};

// Task Files Hooks
export const useTaskFiles = (taskId: string) => {
  return useQuery({
    queryKey: ['task-files', taskId],
    queryFn: () => workshopApi.getTaskFiles(taskId),
    enabled: !!taskId,
  });
};

export const useUploadTaskFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ taskId, file, fileType }: { 
      taskId: string; 
      file: File; 
      fileType: string; 
    }) => workshopApi.uploadTaskFile(taskId, file, fileType),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['task-files', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
    },
  });
};

export const useDeleteTaskFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteTaskFile(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-files'] });
    },
  });
};

// Task Reports Hooks
export const useTaskReports = (taskId: string) => {
  return useQuery({
    queryKey: ['task-reports', taskId],
    queryFn: () => workshopApi.getTaskReports(taskId),
    enabled: !!taskId,
  });
};

export const useCreateTaskReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ taskId, ...data }: { taskId: string } & {
      report_type: string;
      title: string;
      content: string;
      metrics?: Record<string, any>;
    }) => workshopApi.createTaskReport(taskId, { ...data, report_type: data.report_type as 'quality' | 'production' | 'issue' | 'completion' }),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['task-reports', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
    },
  });
};

export const useUpdateTaskReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => 
      workshopApi.updateTaskReport(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-reports'] });
    },
  });
};

export const useDeleteTaskReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteTaskReport(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-reports'] });
    },
  });
};

// Workshop Statistics Hooks
export const useWorkshopStats = (workshopId: string, params?: {
  date_from?: string;
  date_to?: string;
}) => {
  return useQuery({
    queryKey: ['workshop-stats', workshopId, params],
    queryFn: () => workshopApi.getWorkshopStats(workshopId, params),
    enabled: !!workshopId,
  });
};

export const useDashboardData = (workshopId: string) => {
  return useQuery({
    queryKey: ['dashboard', workshopId],
    queryFn: () => workshopApi.getDashboardData(workshopId),
    enabled: !!workshopId,
  });
};
