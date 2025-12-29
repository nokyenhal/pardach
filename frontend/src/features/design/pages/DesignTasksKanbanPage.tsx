import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Grid,
  Badge,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Assignment as AssignmentIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { designsApi } from '../../../services/api/designs';
import { ordersApi } from '../../../services/api/orders';
import { MainLayout } from '../../../app/layout/MainLayout';

interface DesignTask {
  id: string;
  order_id: string;
  order_item_id: string;
  assigned_designer_id: string;
  status: 'DRAFT' | 'SUBMITTED' | 'CUSTOMER_REVIEW' | 'APPROVED' | 'NEEDS_CHANGES';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  title: string;
  description: string;
  design_files: Array<{
    id: string;
    file_url: string;
    file_name: string;
    uploaded_at: string;
  }>;
  created_at: string;
  updated_at: string;
  due_date?: string;
  order?: {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
  };
  order_item?: {
    id: string;
    item_type: string;
    quantity: number;
    specifications: any;
  };
}

const KANBAN_COLUMNS = [
  { 
    id: 'DRAFT', 
    title: 'پیش‌نویس', 
    color: '#6c757d',
    description: 'تسک‌های در حال کار'
  },
  { 
    id: 'SUBMITTED', 
    title: 'ارسال شده', 
    color: '#17a2b8',
    description: 'منتظر بررسی'
  },
  { 
    id: 'CUSTOMER_REVIEW', 
    title: 'بررسی مشتری', 
    color: '#ffc107',
    description: 'در انتظار تأیید مشتری'
  },
  { 
    id: 'APPROVED', 
    title: 'تأیید شده', 
    color: '#28a745',
    description: 'تأیید شده توسط مشتری'
  },
  { 
    id: 'NEEDS_CHANGES', 
    title: 'نیاز به اصلاح', 
    color: '#dc3545',
    description: 'نیاز به تغییرات'
  }
];

const PRIORITY_COLORS = {
  LOW: '#28a745',
  MEDIUM: '#ffc107',
  HIGH: '#fd7e14',
  URGENT: '#dc3545',
};

const PRIORITY_LABELS = {
  LOW: 'کم',
  MEDIUM: 'متوسط',
  HIGH: 'زیاد',
  URGENT: 'فوری',
};

const DesignTasksKanbanPage = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<DesignTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch design tasks
  const { data: tasksResponse, isLoading, error: tasksError } = useQuery({
    queryKey: ['design-tasks'],
    queryFn: async () => {
      const response = await designsApi.getDesignTasks();
      return response?.data || response;
    },
  });

  const tasksData = tasksResponse;

  // Fetch orders for context
  const { data: ordersData } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.getOrders({ page_size: 100 }),
  });

  useEffect(() => {
    if (tasksData) {
      const results = (tasksData as any)?.results || (Array.isArray(tasksData) ? tasksData : []);
      setTasks(results);
      setLoading(false);
    }
    if (tasksError) {
      setError(tasksError instanceof Error ? tasksError.message : 'خطای ناشناخته');
      setLoading(false);
    }
  }, [tasksData, tasksError]);

  const getTasksByStatus = (status: string) => {
    return tasks.filter(task => task.status === status);
  };

  const getPriorityColor = (priority: string) => {
    return PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || '#6c757d';
  };

  const getPriorityLabel = (priority: string) => {
    return PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS] || priority;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const handleTaskClick = (taskId: string) => {
    navigate(`/design/tasks/${taskId}`);
  };

  if (loading || isLoading) {
    return (
      <MainLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (error || tasksError) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری تسک‌ها: {error || (tasksError instanceof Error ? tasksError.message : 'خطای ناشناخته')}
        </Alert>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1">
            تابلوی وظایف طراحی
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {tasks.length} تسک فعال
          </Typography>
        </Box>

        {/* Kanban Board */}
        <Grid container spacing={2}>
          {KANBAN_COLUMNS.map((column) => {
            const columnTasks = getTasksByStatus(column.id);
            
            return (
              <Grid item xs={12} md={2.4} key={column.id}>
                <Paper
                  sx={{
                    p: 2,
                    minHeight: '600px',
                    bgcolor: `${column.color}08`,
                    border: `2px solid ${column.color}20`,
                  }}
                >
                  {/* Column Header */}
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        bgcolor: column.color,
                      }}
                    />
                    <Typography variant="h6" fontWeight="bold">
                      {column.title}
                    </Typography>
                    <Badge
                      badgeContent={columnTasks.length}
                      color="primary"
                      sx={{ ml: 'auto' }}
                    />
                  </Box>
                  
                  <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                    {column.description}
                  </Typography>

                  {/* Tasks */}
                  <Box display="flex" flexDirection="column" gap={2}>
                    {columnTasks.map((task) => (
                      <Card
                        key={task.id}
                        sx={{
                          cursor: 'pointer',
                          '&:hover': {
                            boxShadow: 3,
                            transform: 'translateY(-2px)',
                          },
                          transition: 'all 0.2s ease-in-out',
                        }}
                        onClick={() => handleTaskClick(task.id)}
                      >
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          {/* Task Header */}
                          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                            <Typography variant="subtitle2" fontWeight="bold" noWrap>
                              {task.title}
                            </Typography>
                            <Chip
                              label={getPriorityLabel(task.priority)}
                              size="small"
                              sx={{
                                bgcolor: getPriorityColor(task.priority),
                                color: 'white',
                                fontSize: '0.7rem',
                              }}
                            />
                          </Box>

                          {/* Order Info */}
                          {task.order && (
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <AssignmentIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                سفارش #{task.order.order_number}
                              </Typography>
                            </Box>
                          )}

                          {/* Customer Info */}
                          {task.order && (
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {task.order.customer_name}
                              </Typography>
                            </Box>
                          )}

                          {/* Item Type */}
                          {task.order_item && (
                            <Chip
                              label={task.order_item.item_type}
                              size="small"
                              variant="outlined"
                              sx={{ mb: 1 }}
                            />
                          )}

                          {/* Description */}
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {task.description}
                          </Typography>

                          {/* Due Date */}
                          {task.due_date && (
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <ScheduleIcon 
                                sx={{ 
                                  fontSize: 16, 
                                  color: isOverdue(task.due_date) ? 'error.main' : 'text.secondary' 
                                }} 
                              />
                              <Typography
                                variant="caption"
                                color={isOverdue(task.due_date) ? 'error.main' : 'text.secondary'}
                                fontWeight={isOverdue(task.due_date) ? 'bold' : 'normal'}
                              >
                                {formatDate(task.due_date)}
                                {isOverdue(task.due_date) && ' (گذشته)'}
                              </Typography>
                            </Box>
                          )}

                          {/* Files Count */}
                          {task.design_files && task.design_files.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                              {task.design_files.length} فایل آپلود شده
                            </Typography>
                          )}
                        </CardContent>

                        <CardActions sx={{ p: 1, pt: 0 }}>
                          <Tooltip title="مشاهده جزئیات">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTaskClick(task.id);
                              }}
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="ویرایش">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/design/tasks/${task.id}/edit`);
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                        </CardActions>
                      </Card>
                    ))}

                    {/* Empty State */}
                    {columnTasks.length === 0 && (
                      <Box
                        sx={{
                          p: 3,
                          textAlign: 'center',
                          color: 'text.secondary',
                          border: '2px dashed #ccc',
                          borderRadius: 2,
                        }}
                      >
                        <Typography variant="body2">
                          هیچ تسکی در این مرحله نیست
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Summary Stats */}
        <Paper sx={{ p: 2, mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            خلاصه آمار
          </Typography>
          <Grid container spacing={2}>
            {KANBAN_COLUMNS.map((column) => {
              const count = getTasksByStatus(column.id).length;
              return (
                <Grid item xs={6} sm={2.4} key={column.id}>
                  <Box textAlign="center">
                    <Typography variant="h4" color={column.color} fontWeight="bold">
                      {count}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {column.title}
                    </Typography>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Paper>
      </Box>
    </MainLayout>
  );
};

export default DesignTasksKanbanPage;
