import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreVertIcon,
  Print as PrintIcon,
  LocalShipping as DeliveryIcon,
  PlayArrow as StartIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
  ViewList as ViewListIcon,
  ViewModule as ViewModuleIcon,
} from '@mui/icons-material';
import { useWorkOrders, useMarkAsPrinted, useMarkAsDelivered, useStartProduction, useUpdateWorkOrder } from '../../hooks/useWorkshop';
import { useAuth } from '../../contexts/AuthContext';
import { OrderStatusOverview } from '../../features/orders/components/OrderStatusOverview';
import { WorkshopKanbanBoard } from './WorkshopKanbanBoard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workshopApi } from '../../services/api/workshop';
import toast from 'react-hot-toast';
import { ordersApi } from '../../services/api/orders';
import { WorkOrderForm } from '../../features/workshop/components/WorkOrderForm';
import { TaskForm } from '../../features/workshop/components/TaskForm';
import { 
  CreateWorkOrderRequest, 
  UpdateWorkOrderRequest,
  CreateTaskRequest,
  UpdateTaskRequest
} from '../../shared/types/workshop.types';
import { Add as AddIcon } from '@mui/icons-material';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`workshop-tabpanel-${index}`}
      aria-labelledby={`workshop-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const WorkshopDashboard: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'print' | 'deliver' | 'start' | null;
    orderId: string | null;
  }>({
    open: false,
    type: null,
    orderId: null,
  });

  // Missing state variables
  const [workOrderFormOpen, setWorkOrderFormOpen] = useState(false);
  const [editingWorkOrder, setEditingWorkOrder] = useState<any>(null);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);

  // API hooks
  const { data: workOrdersData, isLoading, error, refetch } = useWorkOrders({
    status: statusFilter || undefined,
    search: searchTerm || undefined,
  });

  // Fetch all orders for overview (only for business_owner and admin)
  const { hasRole } = useAuth();
  const canViewAllOrders = hasRole('admin') || hasRole('business_owner');

  const { data: allOrdersData } = useQuery({
    queryKey: ['workshop-orders-overview'],
    queryFn: async () => {
      const response = await ordersApi.getOrders({ page_size: 100 });
      return response.data;
    },
    enabled: canViewAllOrders,
  });

  const allOrders = allOrdersData?.results || [];

  const markAsPrintedMutation = useMarkAsPrinted();
  const markAsDeliveredMutation = useMarkAsDelivered();
  const startProductionMutation = useStartProduction();

  const workOrders = workOrdersData?.data?.results || [];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    const statuses = ['', 'pending', 'in_progress', 'printed', 'delivered'];
    setStatusFilter(statuses[newValue]);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, orderId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedOrder(orderId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedOrder(null);
  };

  const handleActionClick = (type: 'print' | 'deliver' | 'start') => {
    if (selectedOrder) {
      setActionDialog({
        open: true,
        type,
        orderId: selectedOrder,
      });
    }
    handleMenuClose();
  };

  const handleActionConfirm = async () => {
    if (!actionDialog.orderId) return;

    try {
      switch (actionDialog.type) {
        case 'print':
          await markAsPrintedMutation.mutateAsync(actionDialog.orderId);
          toast.success('وضعیت به چاپ شده تغییر یافت');
          break;
        case 'deliver':
          await markAsDeliveredMutation.mutateAsync(actionDialog.orderId);
          toast.success('وضعیت به تحویل شده تغییر یافت');
          break;
        case 'start':
          await startProductionMutation.mutateAsync(actionDialog.orderId);
          toast.success('تولید آغاز شد');
          break;
      }
    } catch (error) {
      console.error('Action failed:', error);
      toast.error('خطا در انجام عملیات');
    }

    setActionDialog({
      open: false,
      type: null,
      orderId: null,
    });
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      // Logic to map status change to specific mutations if possible, or generic update
      // 'pending' -> 'in_progress' : startProduction
      // 'in_progress' -> 'printed' : markAsPrinted
      // 'printed' -> 'delivered' : markAsDelivered

      if (newStatus === 'in_progress') {
        await startProductionMutation.mutateAsync(orderId);
        toast.success('تولید آغاز شد');
      } else if (newStatus === 'printed') {
        await markAsPrintedMutation.mutateAsync(orderId);
        toast.success('وضعیت چاپ ثبت شد');
      } else if (newStatus === 'delivered') {
        await markAsDeliveredMutation.mutateAsync(orderId);
        toast.success('تحویل ثبت شد');
      } else {
        // Generic update for other transitions (e.g. moving back)
        await workshopApi.updateWorkOrder(orderId, { status: newStatus as any });
        await queryClient.invalidateQueries({ queryKey: ['work-orders'] });
        toast.success('وضعیت بروزرسانی شد');
      }
    } catch (error) {
      console.error('Status change failed:', error);
      toast.error('خطا در تغییر وضعیت');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'in_progress':
        return 'info';
      case 'printed':
        return 'success';
      case 'delivered':
        return 'default';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'در انتظار';
      case 'in_progress':
        return 'در حال تولید';
      case 'printed':
        return 'چاپ شده';
      case 'delivered':
        return 'تحویل داده شده';
      case 'cancelled':
        return 'لغو شده';
      default:
        return status;
    }
  };

  const filteredOrders = workOrders.filter(order => {
    if (tabValue === 0) return true; // همه
    return order.status === statusFilter;
  });

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">خطا در بارگذاری سفارشات کارگاه</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          داشبورد کارگاه
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, display: 'flex' }}>
            <Tooltip title="نمای لیست">
              <IconButton
                color={viewMode === 'list' ? 'primary' : 'default'}
                onClick={() => setViewMode('list')}
              >
                <ViewListIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="نمای بورد (کانبان)">
              <IconButton
                color={viewMode === 'board' ? 'primary' : 'default'}
                onClick={() => setViewMode('board')}
              >
                <ViewModuleIcon />
              </IconButton>
            </Tooltip>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingWorkOrder(null);
              setWorkOrderFormOpen(true);
            }}
            sx={{ mr: 1 }}
          >
            سفارش کار جدید
          </Button>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingTask(null);
              setTaskFormOpen(true);
            }}
            sx={{ mr: 1 }}
          >
            تسک جدید
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
            disabled={isLoading}
          >
            بروزرسانی
          </Button>
        </Box>
      </Box>

      {/* Order Status Overview */}
      {canViewAllOrders && allOrders.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <OrderStatusOverview
              orders={allOrders}
              title="نمای کلی سفارشات کارگاه"
            />
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="جستجو در سفارشات..."
              value={searchTerm}
              onChange={handleSearchChange}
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
              onClick={() => setStatusFilter('')}
            >
              فیلترها
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Tabs / Kanban View */}
      {viewMode === 'list' ? (
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange}>
              <Tab label="همه" />
              <Tab label="در انتظار" />
              <Tab label="در حال تولید" />
              <Tab label="چاپ شده" />
              <Tab label="تحویل داده شده" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <OrdersTable orders={filteredOrders} onMenuClick={handleMenuClick} />
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            <OrdersTable orders={filteredOrders} onMenuClick={handleMenuClick} />
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            <OrdersTable orders={filteredOrders} onMenuClick={handleMenuClick} />
          </TabPanel>
          <TabPanel value={tabValue} index={3}>
            <OrdersTable orders={filteredOrders} onMenuClick={handleMenuClick} />
          </TabPanel>
          <TabPanel value={tabValue} index={4}>
            <OrdersTable orders={filteredOrders} onMenuClick={handleMenuClick} />
          </TabPanel>
        </Card>
      ) : (
        <WorkshopKanbanBoard
          orders={workOrders} // Pass all orders, board handles filtering by columns
          onOrderClick={(id) => console.log('Order clicked:', id)}
          onStatusChange={handleStatusChange}
          onMenuClick={handleMenuClick}
        />
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleActionClick('start')}>
          <StartIcon sx={{ mr: 1 }} />
          شروع تولید
        </MenuItem>
        <MenuItem onClick={() => handleActionClick('print')}>
          <PrintIcon sx={{ mr: 1 }} />
          ثبت چاپ
        </MenuItem>
        <MenuItem onClick={() => handleActionClick('deliver')}>
          <DeliveryIcon sx={{ mr: 1 }} />
          ثبت تحویل
        </MenuItem>
      </Menu>

      {/* Action Dialog */}
      <Dialog
        open={actionDialog.open}
        onClose={() => setActionDialog({ open: false, type: null, orderId: null })}
      >
        <DialogTitle>
          {actionDialog.type === 'start' && 'شروع تولید'}
          {actionDialog.type === 'print' && 'ثبت چاپ'}
          {actionDialog.type === 'deliver' && 'ثبت تحویل'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            آیا مطمئن هستید که می‌خواهید این عمل را انجام دهید؟
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialog({ open: false, type: null, orderId: null })}>
            لغو
          </Button>
          <Button
            onClick={handleActionConfirm}
            variant="contained"
            disabled={
              markAsPrintedMutation.isPending ||
              markAsDeliveredMutation.isPending ||
              startProductionMutation.isPending
            }
          >
            {(markAsPrintedMutation.isPending ||
              markAsDeliveredMutation.isPending ||
              startProductionMutation.isPending) && (
                <CircularProgress size={20} sx={{ mr: 1 }} />
              )}
            تأیید
          </Button>
        </DialogActions>
      </Dialog>

      {/* Forms */}
      <WorkOrderForm
        open={workOrderFormOpen}
        onClose={() => setWorkOrderFormOpen(false)}
        onSubmit={async (data) => {
          if (editingWorkOrder?.id) {
            await workshopApi.updateWorkOrder(editingWorkOrder.id, data as UpdateWorkOrderRequest);
            toast.success('سفارش کار با موفقیت به‌روزرسانی شد');
          } else {
            await workshopApi.createWorkOrder(data as CreateWorkOrderRequest);
            toast.success('سفارش کار با موفقیت ایجاد شد');
          }
          queryClient.invalidateQueries({ queryKey: ['work-orders'] });
          setWorkOrderFormOpen(false);
        }}
        initialData={editingWorkOrder}
      />

      <TaskForm
        open={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
        onSubmit={async (data) => {
          if (editingTask?.id) {
            await workshopApi.updateTask(editingTask.id, data as UpdateTaskRequest);
            toast.success('تسک با موفقیت به‌روزرسانی شد');
          } else {
            await workshopApi.createTask(data as CreateTaskRequest);
            toast.success('تسک با موفقیت ایجاد شد');
          }
          queryClient.invalidateQueries({ queryKey: ['work-orders'] });
          setTaskFormOpen(false);
        }}
        initialData={editingTask}
      />
    </Box>
  );
};

interface OrdersTableProps {
  orders: any[];
  onMenuClick: (event: React.MouseEvent<HTMLElement>, orderId: string) => void;
}

const OrdersTable: React.FC<OrdersTableProps> = ({ orders, onMenuClick }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'in_progress':
        return 'info';
      case 'printed':
        return 'success';
      case 'delivered':
        return 'default';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'در انتظار';
      case 'in_progress':
        return 'در حال تولید';
      case 'printed':
        return 'چاپ شده';
      case 'delivered':
        return 'تحویل داده شده';
      case 'cancelled':
        return 'لغو شده';
      default:
        return status;
    }
  };

  if (orders.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="body1" color="text.secondary">
          هیچ سفارش کاری یافت نشد
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>شناسه</TableCell>
            <TableCell>عنوان</TableCell>
            <TableCell>مشتری</TableCell>
            <TableCell>وضعیت سفارش</TableCell>
            <TableCell>وضعیت کارگاه</TableCell>
            <TableCell>اولویت</TableCell>
            <TableCell>تاریخ ایجاد</TableCell>
            <TableCell>پیشرفت</TableCell>
            <TableCell>عملیات</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  #{order.id}
                  {order.order?.id && (
                    <Typography variant="caption" color="text.secondary">
                      (سفارش: #{order.order.id})
                    </Typography>
                  )}
                </Box>
              </TableCell>
              <TableCell>{order.title}</TableCell>
              <TableCell>{order.customer_name || order.order?.customer_name}</TableCell>
              <TableCell>
                {order.order?.status ? (
                  <Chip
                    label={order.order.status === 'customer_approved' ? 'تأیید شده' :
                      order.order.status === 'printed' ? 'چاپ شده' :
                        order.order.status === 'delivered' ? 'تحویل شده' :
                          order.order.status}
                    color={order.order.status === 'customer_approved' ? 'success' :
                      order.order.status === 'printed' ? 'success' :
                        order.order.status === 'delivered' ? 'success' : 'default'}
                    size="small"
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Chip
                  label={getStatusLabel(order.status)}
                  color={getStatusColor(order.status) as any}
                  size="small"
                />
              </TableCell>
              <TableCell>{order.priority || 'متوسط'}</TableCell>
              <TableCell>
                {new Date(order.created_at).toLocaleDateString('fa-IR')}
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Typography variant="body2">
                    {order.completed_tasks_count || 0} / {order.tasks_count || 0}
                  </Typography>
                  {order.tasks_count > 0 && (
                    <Box sx={{ width: '100%', height: 4, bgcolor: 'grey.200', borderRadius: 1 }}>
                      <Box
                        sx={{
                          width: `${((order.completed_tasks_count || 0) / order.tasks_count) * 100}%`,
                          height: '100%',
                          bgcolor: 'primary.main',
                          borderRadius: 1,
                        }}
                      />
                    </Box>
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Tooltip title="عملیات">
                  <IconButton
                    onClick={(e) => onMenuClick(e, order.id)}
                    size="small"
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default WorkshopDashboard;
