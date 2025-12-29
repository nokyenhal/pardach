import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  CheckCircle as CompleteIcon,
  Schedule as ScheduleIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../../app/layout/MainLayout';
import { CardSkeleton, EmptyState } from '../../../shared/components/common';
import { 
  useWorkOrders, 
  useTasks, 
  useCreateWorkOrder,
  useCreateTask,
  useAssignWorkOrder,
  useAssignTask,
  useStartWorkOrder,
  useStartTask,
  useCompleteWorkOrder,
  useCompleteTask,
  useCancelWorkOrder,
  useFailTask,
} from '../hooks/useWorkshop';
import { WorkOrderForm } from '../components/WorkOrderForm';
import { TaskForm } from '../components/TaskForm';
import { WorkOrderCard } from '../components/WorkOrderCard';
import { TaskCard } from '../components/TaskCard';
import { PermissionGate, useWorkshopPermissions } from '../../../hooks/useWorkshopPermissions';

interface Task {
  id: string;
  name: string;
  stage: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assigned_to?: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
  };
  order_index: number;
  notes?: string;
  meta: Record<string, any>;
  created_at: string;
  updated_at: string;
  work_order?: {
    id: string;
    title: string;
    description: string;
  };
}

// Mock data removed - using real API data

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'success';
    case 'in_progress':
      return 'warning';
    case 'pending':
      return 'info';
    default:
      return 'default';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'error';
    case 'medium':
      return 'warning';
    case 'low':
      return 'success';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'completed':
      return 'تکمیل شده';
    case 'in_progress':
      return 'در حال انجام';
    case 'pending':
      return 'در انتظار';
    case 'cancelled':
      return 'لغو شده';
    default:
      return status;
  }
};

const getPriorityLabel = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'بالا';
    case 'medium':
      return 'متوسط';
    case 'low':
      return 'پایین';
    default:
      return priority;
  }
};

const WorkshopPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [workOrderDialogOpen, setWorkOrderDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingWorkOrder, setEditingWorkOrder] = useState<any>(null);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('');

  // Permissions
  const { 
    canManageWorkOrders, 
    canManageTasks, 
    hasPermission,
    userRoleDisplay 
  } = useWorkshopPermissions();

  // Fetch data from API
  const { data: workOrdersData, isLoading: workOrdersLoading, error: workOrdersError } = useWorkOrders({
    search: searchTerm,
    status: statusFilter || undefined,
  });

  const { data: tasksData, isLoading: tasksLoading, error: tasksError } = useTasks({
    search: searchTerm,
    status: statusFilter || undefined,
  });

  const workOrders = workOrdersData?.data?.results || [];
  const tasks = tasksData?.data?.results || [];

  // Mutations
  const createWorkOrderMutation = useCreateWorkOrder();
  const createTaskMutation = useCreateTask();
  const assignWorkOrderMutation = useAssignWorkOrder();
  const assignTaskMutation = useAssignTask();
  const startWorkOrderMutation = useStartWorkOrder();
  const startTaskMutation = useStartTask();
  const completeWorkOrderMutation = useCompleteWorkOrder();
  const completeTaskMutation = useCompleteTask();
  const cancelWorkOrderMutation = useCancelWorkOrder();
  const failTaskMutation = useFailTask();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, taskId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedTask(taskId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTask(null);
  };

  const handleViewTask = () => {
    if (selectedTask) {
      console.log('View task:', selectedTask);
    }
    handleMenuClose();
  };

  const handleEditTask = () => {
    if (selectedTask) {
      console.log('Edit task:', selectedTask);
    }
    handleMenuClose();
  };

  // حذف نسخه‌های بدون پارامتر، استفاده از هندلرهای مبتنی بر شناسه در پایین


  const handleCreateWorkOrder = (data: any) => {
    if (hasPermission('work_order.create')) {
      createWorkOrderMutation.mutate(data);
    setWorkOrderDialogOpen(false);
    }
  };

  const handleCreateTask = (data: any) => {
    if (hasPermission('task.create')) {
      createTaskMutation.mutate(data);
    setTaskDialogOpen(false);
    }
  };

  const handleStartWorkOrder = (workOrderId: string) => {
    if (hasPermission('work_order.start')) {
      startWorkOrderMutation.mutate(workOrderId);
    }
  };

  const handleCompleteWorkOrder = (workOrderId: string) => {
    if (hasPermission('work_order.complete')) {
      completeWorkOrderMutation.mutate(workOrderId);
    }
  };

  const handleCancelWorkOrder = (workOrderId: string) => {
    if (hasPermission('work_order.cancel')) {
      cancelWorkOrderMutation.mutate({ id: workOrderId });
    }
  };

  const handleStartTask = (taskId: string) => {
    if (hasPermission('task.start')) {
      startTaskMutation.mutate(taskId);
    }
  };

  const handleCompleteTask = (taskId: string) => {
    if (hasPermission('task.complete')) {
      completeTaskMutation.mutate({ id: taskId });
    }
  };

  const handleFailTask = (taskId: string) => {
    if (hasPermission('task.fail')) {
      failTaskMutation.mutate({ id: taskId });
    }
  };

  const handleAssignWorkOrder = (workOrderId: string, assignedTo: string) => {
    if (hasPermission('work_order.assign')) {
      assignWorkOrderMutation.mutate({ id: workOrderId, assignedTo });
    }
  };

  const handleAssignTask = (taskId: string, assignedTo: string) => {
    if (hasPermission('task.assign')) {
      assignTaskMutation.mutate({ id: taskId, assignedTo });
    }
  };

  // Transform API data to match UI expectations
  const transformedWorkOrders = workOrders.map(wo => ({
    id: wo.id,
    title: wo.title || wo.order_number || `سفارش کار #${wo.id}`,
    description: typeof wo.notes === 'string' ? wo.notes : '',
    status: wo.status,
    priority: wo.priority || 'medium' as 'low' | 'medium' | 'high',
    assignedTo: wo.assigned_to ? `${wo.assigned_to.first_name} ${wo.assigned_to.last_name}` : 'تخصیص داده نشده',
    dueDate: wo.due_date || '',
    progress: wo.status === 'completed' ? 100 : wo.status === 'in_progress' ? 50 : 0,
    orderId: `WO-${wo.id}`,
    customer: wo.customer ? (typeof wo.customer === 'string' ? wo.customer : wo.customer.name || '') : wo.business_customer ? (typeof wo.business_customer === 'string' ? wo.business_customer : wo.business_customer.name || '') : 'نامشخص',
  }));

  const transformedTasks = tasks.map(task => ({
    id: task.id,
    title: task.name,
    description: task.description || task.notes || '',
    status: task.status,
    priority: task.priority || 'medium' as 'low' | 'medium' | 'high',
    assignedTo: task.assigned_to ? `${task.assigned_to.first_name} ${task.assigned_to.last_name}` : 'تخصیص داده نشده',
    dueDate: '',
    progress: task.status === 'completed' ? 100 : task.status === 'in_progress' ? 50 : 0,
    orderId: `TASK-${task.id}`,
    customer: 'کارگاه',
  }));

  // Filter data based on selected tab
  const getFilteredData = () => {
    const data = selectedTab === 0 ? transformedWorkOrders : transformedTasks;
    
    if (selectedTab === 0) return data as any[]; // All work orders
    if (selectedTab === 1) return (data as any[]).filter((item: any) => item.status === 'pending');
    if (selectedTab === 2) return (data as any[]).filter((item: any) => item.status === 'in_progress');
    if (selectedTab === 3) return (data as any[]).filter((item: any) => item.status === 'completed');
    
    return data as any[];
  };

  const filteredData = getFilteredData();

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
          <Typography variant="h4">
            کارگاه
          </Typography>
            <Typography variant="body2" color="text.secondary">
              نقش شما: {userRoleDisplay}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <PermissionGate permission="work_order.create">
          <Button
            variant="contained"
            startIcon={<AddIcon />}
                onClick={() => setWorkOrderDialogOpen(true)}
              >
                سفارش کار جدید
              </Button>
            </PermissionGate>
            <PermissionGate permission="task.create">
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setTaskDialogOpen(true)}
              >
                تسک جدید
          </Button>
            </PermissionGate>
          </Box>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="جستجو در وظایف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
            >
              فیلتر
            </Button>
          </Box>
        </Paper>

        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={selectedTab}
            onChange={handleTabChange}
            variant="fullWidth"
          >
            <Tab label="همه وظایف" />
            <Tab label="در انتظار" />
            <Tab label="در حال انجام" />
            <Tab label="تکمیل شده" />
          </Tabs>
        </Paper>

        {workOrdersLoading || tasksLoading ? (
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {Array.from({ length: 6 }).map((_, index) => (
                <Grid item xs={12} md={6} lg={4} key={index}>
                  <CardSkeleton />
                </Grid>
              ))}
            </Grid>
          </Box>
        ) : workOrdersError || tasksError ? (
          <Box sx={{ p: 3 }}>
            <EmptyState
              type="error"
              title="خطا در بارگذاری داده‌ها"
              message={(workOrdersError as any)?.message || (tasksError as any)?.message || 'خطای ناشناخته'}
              actionLabel="تلاش مجدد"
              onAction={() => window.location.reload()}
            />
          </Box>
        ) : (
          <Box>
            {selectedTab === 0 && (
              <Grid container spacing={3}>
                {workOrders.map((workOrder) => (
                  <Grid item xs={12} md={6} lg={4} key={workOrder.id}>
                    <WorkOrderCard
                      workOrder={workOrder}
                      onStart={handleStartWorkOrder}
                      onPrint={(id) => console.log('Print registered for work order:', id)}
                      onDeliver={(id) => console.log('Deliver registered for work order:', id)}
                      onView={(id) => console.log('View work order:', id)}
                      onEdit={(id) => console.log('Edit work order:', id)}
                      isLoading={startWorkOrderMutation.isPending}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
            
            {selectedTab === 1 && (
              <Grid container spacing={3}>
                {tasks.map((task) => (
                  <Grid item xs={12} md={6} lg={4} key={task.id}>
                    <TaskCard
                      task={task}
                      onStart={handleStartTask}
                      onComplete={handleCompleteTask}
                      onPause={(id) => console.log('Pause task:', id)}
                      onView={(id) => console.log('View task:', id)}
                      onEdit={(id) => console.log('Edit task:', id)}
                      isLoading={startTaskMutation.isPending || completeTaskMutation.isPending}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        <WorkOrderForm
          open={workOrderDialogOpen}
          onClose={() => setWorkOrderDialogOpen(false)}
          onSubmit={handleCreateWorkOrder}
          initialData={editingWorkOrder}
        />

        <TaskForm
          open={taskDialogOpen}
          onClose={() => setTaskDialogOpen(false)}
          onSubmit={handleCreateTask}
          initialData={editingTask}
        />
      </Box>
    </MainLayout>
  );
};

export default WorkshopPage;