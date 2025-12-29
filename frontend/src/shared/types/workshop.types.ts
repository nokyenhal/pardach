export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  workshop?: string | { id: string; name: string }; // Workshop associated with customer
  created_at: string;
  updated_at: string;
}

export interface CreateWorkOrderRequest {
  workshop: string;
  order: string;
  order_type: string;
  section?: string;
  priority?: 'low' | 'medium' | 'high';
  customer?: string;
  business_customer?: string;
  notes?: string;
}

export interface UpdateWorkOrderRequest {
  workshop?: string | { id: string; name: string };
  order?: string | { id: string; order_number: string; customer_name: string; };
  order_type?: string;
  section?: string;
  priority?: 'low' | 'medium' | 'high';
  customer?: string | { id: string; name: string; email: string; };
  business_customer?: string | { id: string; name: string; };
  notes?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assigned_to?: string | { id: string; first_name: string; last_name: string; username: string; };
}

export interface WorkOrder {
  id: string;
  order_number: string;
  order: {
    id: string;
    order_number: string;
    customer_name: string;
  };
  customer: {
    id: string;
    name: string;
    email: string;
  };
  business_customer: {
    id: string;
    name: string;
  };
  order_type: string;
  section: string;
  assigned_to: {
    id: string;
    first_name: string;
    last_name: string;
    username: string;
  };
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high';
  notes: string;
  created_at: string;
  updated_at: string;
  workshop?: string | { id: string; name: string };
  title?: string;
  tasks_count?: number;
  completed_tasks_count?: number;
  workshop_name?: string;
  order_type_display?: string;
  customer_name?: string;
  due_date?: string;
  printed_at?: string;
  delivered_at?: string;
}

export interface Task {
  id: string;
  work_order: string;
  name: string;
  description: string;
  section: string;
  assigned_to: {
    id: string;
    first_name: string;
    last_name: string;
  };
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  estimated_duration: number;
  actual_duration?: number;
  meta: Record<string, any>;
  created_at: string;
  updated_at: string;
  print_process?: string;
  title?: string;
  estimated_hours?: number;
  notes?: string;
  stage?: string;
  order_index?: number;
  completed?: boolean;
  completed_at?: string;
  assigned_to_name?: string;
}

export interface CreateTaskRequest {
  work_order: string;
  print_process?: string;
  section?: string;
  title?: string;
  name: string;
  description: string;
  priority?: 'low' | 'medium' | 'high';
  assigned_to?: string;
  estimated_hours?: number;
  estimated_duration?: number;
  notes?: string;
  meta?: Record<string, any>;
}

export interface UpdateTaskRequest {
  work_order?: string | { id: string; order_number: string; };
  print_process?: string;
  section?: string;
  title?: string;
  name?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  assigned_to?: string | { id: string; first_name: string; last_name: string; };
  estimated_hours?: number;
  estimated_duration?: number;
  notes?: string;
  meta?: Record<string, any>;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  actual_hours?: number;
  actual_duration?: number;
}

export interface PrintProcess {
  id: string;
  work_order: string;
  name: string;
  description: string;
  order: number;
  status: 'pending' | 'started' | 'completed' | 'failed';
  started_at?: string;
  completed_at?: string;
  notes?: string;
  stage?: string;
  assigned_to?: string | { id: string; name: string };
  created_at: string;
  updated_at: string;
}

export interface CreatePrintProcessRequest {
  work_order: string;
  name: string;
  description: string;
  order?: number;
  stage?: string;
  assigned_to?: string;
  notes?: string;
}

export interface UpdatePrintProcessRequest extends Partial<CreatePrintProcessRequest> {
  status?: 'pending' | 'started' | 'completed' | 'failed';
  started_at?: string;
  completed_at?: string;
}

export interface TaskFile {
  id: string;
  task: string;
  filename: string;
  file_name?: string;
  file_type: string;
  file_size: number;
  role: 'input' | 'output' | 'preview' | 'qc_photo' | 'document' | 'template';
  file: string;
  description: string;
  uploaded_by: {
    id: string;
    first_name: string;
    last_name: string;
  };
  uploaded_by_name?: string;
  uploaded_at?: string;
  created_at: string;
}

export interface TaskReport {
  id: string;
  task: string;
  title: string;
  description: string;
  content?: string;
  report_type: 'quality' | 'production' | 'issue' | 'completion';
  metrics: Record<string, any>;
  reported_by: {
    id: string;
    first_name: string;
    last_name: string;
  };
  created_by_name?: string;
  created_at: string;
}

export interface WorkshopStaff {
  id: string;
  user: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  workshop: {
    id: string;
    name: string;
  };
  role: 'manager' | 'operator' | 'supervisor';
  is_active: boolean;
  joined_at: string;
}

export interface Business {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopStats {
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
}

export interface WorkOrderFilters {
  status?: string;
  section?: string;
  assigned_to?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface TaskFilters {
  work_order?: string;
  status?: string;
  assigned_to?: string;
  section?: string;
  search?: string;
  page?: number;
  page_size?: number;
}