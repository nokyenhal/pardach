import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Box,
  IconButton,
  Menu,
  MenuItem,
  LinearProgress,
  Avatar,
} from '@mui/material';
import {
  MoreVert as MoreIcon,
  PlayArrow as StartIcon,
  CheckCircle as CompleteIcon,
  Print as PrintIcon,
  LocalShipping as DeliveryIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { WorkOrder } from '../../../shared/types/workshop.types';

interface WorkOrderCardProps {
  workOrder: WorkOrder;
  onStart?: (workOrderId: string) => void;
  onPrint?: (workOrderId: string) => void;
  onDeliver?: (workOrderId: string) => void;
  onEdit?: (workOrderId: string) => void;
  onView?: (workOrderId: string) => void;
  isLoading?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'default';
    case 'in_progress':
      return 'primary';
    case 'printed':
      return 'info';
    case 'delivered':
      return 'success';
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

const getPriorityColor = (priority: string | number | undefined) => {
  if (typeof priority === 'number') {
    if (priority <= 50) return 'error';
    if (priority <= 100) return 'warning';
    return 'success';
  }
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

const getPriorityLabel = (priority: string | number | undefined) => {
  if (typeof priority === 'number') {
    if (priority <= 50) return 'بالا';
    if (priority <= 100) return 'متوسط';
    return 'پایین';
  }
  switch (priority) {
    case 'high':
      return 'بالا';
    case 'medium':
      return 'متوسط';
    case 'low':
      return 'پایین';
    default:
      return 'نامشخص';
  }
};

export const WorkOrderCard: React.FC<WorkOrderCardProps> = ({
  workOrder,
  onStart,
  onPrint,
  onDeliver,
  onEdit,
  onView,
  isLoading = false,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const getProgressValue = () => {
    if (!workOrder.tasks_count || workOrder.tasks_count === 0) return 0;
    return ((workOrder.completed_tasks_count || 0) / workOrder.tasks_count) * 100;
  };

  const canStart = workOrder.status === 'pending';
  const canPrint = workOrder.status === 'in_progress';
  const canDeliver = false; // Status 'printed' doesn't exist

  return (
    <Card sx={{ mb: 2, opacity: isLoading ? 0.7 : 1 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" component="h3">
            {workOrder.title || `سفارش کار #${workOrder.id}`}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={getStatusLabel(workOrder.status)}
              color={getStatusColor(workOrder.status) as any}
              size="small"
            />
            <Chip
              label={getPriorityLabel(workOrder.priority)}
              color={getPriorityColor(workOrder.priority) as any}
              size="small"
              variant="outlined"
            />
            <IconButton size="small" onClick={handleMenuOpen}>
              <MoreIcon />
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
            کارگاه: {workOrder.workshop_name || 'نامشخص'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            نوع: {workOrder.order_type_display || workOrder.order_type || 'نامشخص'}
          </Typography>
        </Box>

        {workOrder.customer_name && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Avatar sx={{ width: 24, height: 24 }}>
              <Typography variant="caption">
                {workOrder.customer_name?.charAt(0).toUpperCase() || '?'}
              </Typography>
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              مشتری: {workOrder.customer_name}
            </Typography>
          </Box>
        )}

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              پیشرفت تسک‌ها
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {workOrder.completed_tasks_count || 0} از {workOrder.tasks_count || 0}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={getProgressValue()}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        {workOrder.due_date && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              تاریخ سررسید: {new Date(workOrder.due_date).toLocaleDateString('fa-IR')}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            ایجاد شده: {new Date(workOrder.created_at).toLocaleDateString('fa-IR')}
          </Typography>
          {workOrder.printed_at && (
            <Typography variant="caption" color="text.secondary">
              چاپ شده: {new Date(workOrder.printed_at).toLocaleDateString('fa-IR')}
            </Typography>
          )}
          {workOrder.delivered_at && (
            <Typography variant="caption" color="text.secondary">
              تحویل داده شده: {new Date(workOrder.delivered_at).toLocaleDateString('fa-IR')}
            </Typography>
          )}
        </Box>
      </CardContent>

      <CardActions>
        {canStart && onStart && (
          <Button
            size="small"
            startIcon={<StartIcon />}
            onClick={() => onStart(workOrder.id)}
            disabled={isLoading}
          >
            شروع تولید
          </Button>
        )}
        {canPrint && onPrint && (
          <Button
            size="small"
            startIcon={<PrintIcon />}
            onClick={() => onPrint(workOrder.id)}
            disabled={isLoading}
            color="info"
          >
            ثبت چاپ
          </Button>
        )}
        {canDeliver && onDeliver && (
          <Button
            size="small"
            startIcon={<DeliveryIcon />}
            onClick={() => onDeliver(workOrder.id)}
            disabled={isLoading}
            color="success"
          >
            ثبت تحویل
          </Button>
        )}
      </CardActions>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {onView && (
          <MenuItem onClick={() => handleAction(() => onView(workOrder.id))}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده جزئیات
          </MenuItem>
        )}
        {onEdit && (
          <MenuItem onClick={() => handleAction(() => onEdit(workOrder.id))}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
        )}
      </Menu>
    </Card>
  );
};
