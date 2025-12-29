import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useNavigate } from 'react-router-dom';
import { useOrders, useDeleteOrder } from '../hooks/useOrders';
import { OrderForm } from '../components/OrderForm';
import { OrderFilters } from '../../../shared/types/orders.types';
import { useAuth } from '../../../contexts/AuthContext';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'delivered':
      return 'success';
    case 'printed':
      return 'success';
    case 'ready_to_print':
      return 'warning';
    case 'assigned':
      return 'info';
    case 'submitted':
      return 'primary';
    case 'draft':
      return 'default';
    case 'cancelled':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'draft':
      return 'پیش‌نویس';
    case 'submitted':
      return 'ثبت شده';
    case 'assigned':
      return 'تخصیص یافته';
    case 'ready_to_print':
      return 'آماده چاپ';
    case 'printed':
      return 'چاپ شده';
    case 'delivered':
      return 'تحویل شده';
    case 'cancelled':
      return 'لغو شده';
    default:
      return status;
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'بالا':
      return 'error';
    case 'متوسط':
      return 'warning';
    case 'پایین':
      return 'success';
    default:
      return 'default';
  }
};

const OrdersPage = () => {
  const navigate = useNavigate();
  const { hasRole, user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  
  // Use real API data
  const filters: OrderFilters = {
    search: searchTerm || undefined,
  };
  const { data: ordersData, isLoading, error } = useOrders(filters);
  const orders = ordersData?.data?.results || [];
  
  const deleteOrderMutation = useDeleteOrder();
  
  // بررسی نقش کاربر
  const isCustomer = hasRole('customer');
  const isAdmin = hasRole('admin');
  const isBusinessOwner = hasRole('business_owner');
  
  // مشتری فقط می‌تواند سفارشات خودش را ببیند (API باید فیلتر کند)
  // اما برای اطمینان، در فرانت هم چک می‌کنیم
  const canEditOrder = (order: any) => {
    if (isAdmin || isBusinessOwner) return true;
    if (isCustomer) {
      // مشتری فقط می‌تواند سفارشات draft خودش را ویرایش کند
      return order.status === 'draft' && order.customer.id === user?.id;
    }
    return false;
  };
  
  const canDeleteOrder = (order: any) => {
    if (isAdmin || isBusinessOwner) return true;
    if (isCustomer) {
      // مشتری فقط می‌تواند سفارشات draft خودش را حذف کند
      return order.status === 'draft' && order.customer.id === user?.id;
    }
    return false;
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, orderId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedOrder(orderId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedOrder(null);
  };

  const handleViewOrder = () => {
    if (selectedOrder) {
      navigate(`/orders/${selectedOrder}`);
    }
    handleMenuClose();
  };

  const handleEditOrder = () => {
    if (selectedOrder) {
      const order = orders.find((o: any) => o.id === selectedOrder);
      if (order) {
        setEditingOrder(order);
        setOpenDialog(true);
      }
    }
    handleMenuClose();
  };

  const handleDeleteOrder = () => {
    if (selectedOrder) {
      deleteOrderMutation.mutate(selectedOrder);
    }
    handleMenuClose();
  };

  const handleCreateOrder = () => {
    setEditingOrder(null);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingOrder(null);
  };

  const getPriorityLabel = (priority: string) => {
    const priorityMap: Record<string, string> = {
      'low': 'پایین',
      'medium': 'متوسط',
      'high': 'بالا',
    };
    return priorityMap[priority] || priority;
  };

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            {isCustomer ? 'سفارشات من' : 'سفارشات'}
          </Typography>
          {(isAdmin || isBusinessOwner || isCustomer) && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateOrder}
            >
              سفارش جدید
            </Button>
          )}
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="جستجو در سفارشات..."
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

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            خطا در بارگذاری سفارشات: {(error as any)?.message || 'خطای ناشناخته'}
          </Alert>
        ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
                  <TableRow>
                <TableCell>شماره سفارش</TableCell>
                <TableCell>مشتری</TableCell>
                <TableCell>قالب</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>ست‌بند</TableCell>
                {!isCustomer && (
                  <>
                    <TableCell>وضعیت ست‌بندی</TableCell>
                    <TableCell>تأیید مشتری</TableCell>
                  </>
                )}
                <TableCell>نوع سفارش</TableCell>
                <TableCell>مبلغ</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>{order.id}</TableCell>
                  <TableCell>
                    {order.customer.first_name && order.customer.last_name
                      ? `${order.customer.first_name} ${order.customer.last_name}`
                      : order.customer.username}
                  </TableCell>
                  <TableCell>{order.template.title}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(order.status)}
                      color={getStatusColor(order.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {order.assigned_to ? (
                      <Typography variant="body2">
                        {order.assigned_to.first_name && order.assigned_to.last_name
                          ? `${order.assigned_to.first_name} ${order.assigned_to.last_name}`
                          : order.assigned_to.username}
                      </Typography>
                    ) : (
                      <Chip label="تخصیص نیافته" size="small" color="warning" variant="outlined" />
                    )}
                  </TableCell>
                  {!isCustomer && (
                    <>
                      <TableCell>
                        {order.set_design ? (
                          <Chip
                            label={order.set_design.status === 'pending' ? 'در انتظار' :
                                   order.set_design.status === 'in_progress' ? 'در حال انجام' :
                                   order.set_design.status === 'review' ? 'بررسی' :
                                   order.set_design.status === 'approved' ? 'تأیید شده' :
                                   order.set_design.status === 'done' ? 'تکمیل شده' : order.set_design.status}
                            color={order.set_design.status === 'pending' ? 'default' :
                                   order.set_design.status === 'in_progress' ? 'primary' :
                                   order.set_design.status === 'review' ? 'warning' :
                                   order.set_design.status === 'approved' ? 'success' :
                                   order.set_design.status === 'done' ? 'success' : 'default'}
                            size="small"
                          />
                        ) : (
                          <Chip label="ایجاد نشده" size="small" color="default" variant="outlined" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.customer_approval_status === 'pending' ? 'در انتظار' :
                                 order.customer_approval_status === 'approved' ? 'تأیید شده' :
                                 order.customer_approval_status === 'rejected' ? 'رد شده' :
                                 order.customer_approval_status === 'needs_revision' ? 'نیاز به اصلاح' : 'نامشخص'}
                          color={order.customer_approval_status === 'pending' ? 'info' :
                                 order.customer_approval_status === 'approved' ? 'success' :
                                 order.customer_approval_status === 'rejected' ? 'error' :
                                 order.customer_approval_status === 'needs_revision' ? 'warning' : 'default'}
                          size="small"
                        />
                      </TableCell>
                    </>
                  )}
                  <TableCell>
                    <Chip
                      label={order.order_type === 'online' ? 'آنلاین' : order.order_type === 'onsite' ? 'حضوری' : 'تلفنی'}
                      color="info"
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{order.total_amount.toLocaleString()} تومان</TableCell>
                  <TableCell>{new Date(order.created_at).toLocaleDateString('fa-IR')}</TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, order.id)}
                    >
                      <MoreIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewOrder}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          {selectedOrder && canEditOrder(orders.find((o: any) => o.id === selectedOrder)) && (
            <MenuItem onClick={handleEditOrder}>
              <EditIcon sx={{ mr: 1 }} />
              ویرایش
            </MenuItem>
          )}
          {selectedOrder && canDeleteOrder(orders.find((o: any) => o.id === selectedOrder)) && (
            <MenuItem 
              onClick={handleDeleteOrder}
              disabled={deleteOrderMutation.isPending}
            >
              <DeleteIcon sx={{ mr: 1 }} />
              {deleteOrderMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </MenuItem>
          )}
        </Menu>

        <OrderForm
          open={openDialog}
          onClose={handleCloseDialog}
          order={editingOrder}
        />
      </Box>
    </MainLayout>
  );
};

export default OrdersPage;