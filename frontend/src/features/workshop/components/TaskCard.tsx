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
  Pause as PauseIcon,
  CheckCircle as CompleteIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { Task } from '../../../shared/types/workshop.types';

interface TaskCardProps {
  task: Task;
  onStart?: (taskId: string) => void;
  onPause?: (taskId: string) => void;
  onComplete?: (taskId: string) => void;
  onEdit?: (taskId: string) => void;
  onView?: (taskId: string) => void;
  isLoading?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'todo':
      return 'default';
    case 'doing':
      return 'primary';
    case 'hold':
      return 'warning';
    case 'done':
      return 'success';
    case 'fail':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'todo':
      return 'در انتظار';
    case 'doing':
      return 'در حال انجام';
    case 'hold':
      return 'متوقف';
    case 'done':
      return 'انجام شده';
    case 'fail':
      return 'ناموفق';
    default:
      return status;
  }
};

const getStageLabel = (stage: string) => {
  const stageLabels: Record<string, string> = {
    setdesign: 'ست‌بندی',
    paper_print: 'چاپ روی کاغذ',
    heat_press: 'پرس حرارتی',
    manual_print: 'چاپ دستی',
    laser_engrave: 'حکاکی لیزری',
    qc: 'کنترل کیفیت',
    pack: 'بسته‌بندی',
  };
  return stageLabels[stage] || stage;
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onStart,
  onPause,
  onComplete,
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
    if (task.status === 'completed') return 100;
    if (task.status === 'in_progress') return 50;
    if (task.status === 'cancelled') return 0;
    return 0;
  };

  const canStart = task.status === 'pending';
  const canPause = task.status === 'in_progress';
  const canComplete = task.status === 'in_progress' || task.status === 'pending';

  return (
    <Card sx={{ mb: 2, opacity: isLoading ? 0.7 : 1 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" component="h3">
            {task.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={getStatusLabel(task.status)}
              color={getStatusColor(task.status) as any}
              size="small"
            />
            <IconButton size="small" onClick={handleMenuOpen}>
              <MoreIcon />
            </IconButton>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" gutterBottom>
          {task.description}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Chip
            label={getStageLabel(task.stage ?? '')}
            size="small"
            variant="outlined"
          />
          <Typography variant="body2" color="text.secondary">
            ترتیب: {task.order_index ?? 0}
          </Typography>
        </Box>

        {(task.assigned_to_name || (task.assigned_to && `${task.assigned_to.first_name} ${task.assigned_to.last_name}`)) && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Avatar sx={{ width: 24, height: 24 }}>
              <PersonIcon fontSize="small" />
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              {task.assigned_to_name || (task.assigned_to ? `${task.assigned_to.first_name} ${task.assigned_to.last_name}` : '')}
            </Typography>
          </Box>
        )}

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              پیشرفت
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {getProgressValue()}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={getProgressValue()}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        {task.notes && (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            {task.notes}
          </Typography>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            ایجاد شده: {new Date(task.created_at).toLocaleDateString('fa-IR')}
          </Typography>
          {task.completed_at && (
            <Typography variant="caption" color="text.secondary">
              تکمیل شده: {new Date(task.completed_at).toLocaleDateString('fa-IR')}
            </Typography>
          )}
        </Box>
      </CardContent>

      <CardActions>
        {canStart && onStart && (
          <Button
            size="small"
            startIcon={<StartIcon />}
            onClick={() => onStart(task.id)}
            disabled={isLoading}
          >
            شروع
          </Button>
        )}
        {canPause && onPause && (
          <Button
            size="small"
            startIcon={<PauseIcon />}
            onClick={() => onPause(task.id)}
            disabled={isLoading}
          >
            متوقف
          </Button>
        )}
        {canComplete && onComplete && (
          <Button
            size="small"
            startIcon={<CompleteIcon />}
            onClick={() => onComplete(task.id)}
            disabled={isLoading}
            color="success"
          >
            تکمیل
          </Button>
        )}
      </CardActions>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {onView && (
          <MenuItem onClick={() => handleAction(() => onView(task.id))}>
            <ScheduleIcon sx={{ mr: 1 }} />
            مشاهده جزئیات
          </MenuItem>
        )}
        {onEdit && (
          <MenuItem onClick={() => handleAction(() => onEdit(task.id))}>
            <MoreIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
        )}
      </Menu>
    </Card>
  );
};
