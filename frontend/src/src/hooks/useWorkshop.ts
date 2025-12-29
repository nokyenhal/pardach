import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workshopApi } from '../services/api/workshop';
import { toast } from 'react-toastify';
import { 
  WorkOrder, 
  Task, 
  CreateWorkOrderRequest, 
  UpdateWorkOrderRequest,
  CreateTaskRequest,
  UpdateTaskRequest
} from '../shared/types/workshop.types';

// Work Orders
export const useWorkOrders = (params?: {
  page?: number;
  page_size?: number;
  status?: string;
  workshop?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['work-orders', params],
    queryFn: () => workshopApi.getWorkOrders(params),
  });
};

export const useWorkOrder = (id: string) => {
  return useQuery({
    queryKey: ['work-order', id],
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
      toast.success('سفارش کار با موفقیت ایجاد شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در ایجاد سفارش کار');
    },
  });
};

export const useUpdateWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateWorkOrderRequest }) => 
      workshopApi.updateWorkOrder(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['work-order', id] });
      toast.success('سفارش کار با موفقیت به‌روزرسانی شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در به‌روزرسانی سفارش کار');
    },
  });
};

export const useDeleteWorkOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.deleteWorkOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      toast.success('سفارش کار با موفقیت حذف شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در حذف سفارش کار');
    },
  });
};

// Work Order Actions
export const useMarkAsPrinted = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.markAsPrinted(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['work-order', id] });
      toast.success('سفارش کار به عنوان چاپ شده ثبت شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در ثبت چاپ');
    },
  });
};

export const useMarkAsDelivered = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.markAsDelivered(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['work-order', id] });
      toast.success('سفارش کار به عنوان تحویل داده شده ثبت شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در ثبت تحویل');
    },
  });
};

export const useStartProduction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.startProduction(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['work-order', id] });
      toast.success('تولید شروع شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در شروع تولید');
    },
  });
};

export const useActiveTasks = () => {
  return useQuery({
    queryKey: ['active-tasks'],
    queryFn: () => workshopApi.getActiveTasks(),
  });
};

export const useWorkOrderTasks = (id: string) => {
  return useQuery({
    queryKey: ['work-order-tasks', id],
    queryFn: () => workshopApi.getWorkOrderTasks(id),
    enabled: !!id,
  });
};

// Tasks
export const useTasks = (params?: {
  page?: number;
  page_size?: number;
  status?: string;
  work_order?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => workshopApi.getTasks(params),
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: ['task', id],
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
      toast.success('تسک با موفقیت ایجاد شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در ایجاد تسک');
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) => 
      workshopApi.updateTask(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      toast.success('تسک با موفقیت به‌روزرسانی شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در به‌روزرسانی تسک');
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
      toast.success('تسک با موفقیت حذف شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در حذف تسک');
    },
  });
};

// Task Actions
export const useMarkTaskCompleted = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.markTaskCompleted(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      toast.success('تسک به عنوان تکمیل شده ثبت شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در ثبت تکمیل تسک');
    },
  });
};

export const useStartTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => workshopApi.startTask(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      toast.success('تسک شروع شد');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'خطا در شروع تسک');
    },
  });
};
