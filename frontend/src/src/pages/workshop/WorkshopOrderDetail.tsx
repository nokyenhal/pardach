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
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Print as PrintIcon,
  LocalShipping as DeliveryIcon,
  PlayArrow as StartIcon,
  CheckCircle as CheckIcon,
  PlayCircle as PlayIcon,
  PauseCircle as PauseIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkOrder, useWorkOrderTasks, useMarkTaskCompleted, useStartTask } from '../../hooks/useWorkshop';
import { FileManager } from '../../components/files/FileManager';
import { OrderTimeline } from '../../features/orders/components/OrderTimeline';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '../../services/api/orders';

const WorkshopOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'complete' | 'start' | null;
    taskIds: string[];
  }>({
    open: false,
    type: null,
    taskIds: [],
  });

  // API hooks
  const { data: workOrderResponse, isLoading: orderLoading, error: orderError } = useWorkOrder(id!);
  const { data: tasksResponse, isLoading: tasksLoading, error: tasksError } = useWorkOrderTasks(id!);
  const workOrder: any = workOrderResponse?.data;
  const tasks: any[] = (tasksResponse as any)?.data || [];
  
  // Fetch related order details for timeline
  const { data: orderData } = useQuery({
    queryKey: ['orders', workOrder?.order?.id],
    queryFn: async () => {
      if (workOrder?.order?.id) {
        const response = await ordersApi.getOrder(workOrder.order.id);
        return response.data;
      }
      return null;
    },
    enabled: !!workOrder?.order?.id,
  });
  
  const markTaskCompletedMutation = useMarkTaskCompleted();
  const startTaskMutation = useStartTask();

  const handleTaskSelect = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const handleSelectAll = () => {
    if (selectedTasks.length === tasks?.length) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(tasks?.map(task => task.id) || []);
    }
  };

  const handleActionClick = (type: 'complete' | 'start') => {
    if (selectedTasks.length === 0) return;
    
    setActionDialog({
      open: true,
      type,
      taskIds: selectedTasks,
    });
  };

  const handleActionConfirm = async () => {
    try {
      if (actionDialog.type === 'complete') {
        for (const taskId of actionDialog.taskIds) {
          await markTaskCompletedMutation.mutateAsync(taskId);
        }
      } else if (actionDialog.type === 'start') {
        for (const taskId of actionDialog.taskIds) {
          await startTaskMutation.mutateAsync(taskId);
        }
      }
      setSelectedTasks([]);
    } catch (error) {
      console.error('Action failed:', error);
    }

    setActionDialog({
      open: false,
      type: null,
      taskIds: [],
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'default';
      case 'doing':
        return 'info';
      case 'done':
        return 'success';
      case 'hold':
        return 'warning';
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
      case 'done':
        return 'انجام شده';
      case 'hold':
        return 'متوقف';
      case 'fail':
        return 'ناموفق';
      default:
        return status;
    }
  };

  const getStageLabel = (stage: string) => {
    switch (stage) {
      case 'setdesign':
        return 'ست‌بندی';
      case 'paper_print':
        return 'چاپ روی کاغذ';
      case 'heat_press':
        return 'پرس حرارتی';
      case 'manual_print':
        return 'چاپ دستی';
      case 'laser_engrave':
        return 'حکاکی لیزری';
      case 'qc':
        return 'کنترل کیفیت';
      case 'pack':
        return 'بسته‌بندی';
      default:
        return stage;
    }
  };

  if (orderLoading || tasksLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (orderError || tasksError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">خطا در بارگذاری سفارش کار</Alert>
      </Box>
    );
  }

  if (!workOrder) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          سفارش کار یافت نشد
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/workshop')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Box>
          <Typography variant="h4" component="h1">
            سفارش کار #{workOrder.id}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {workOrder.title}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Order Info */}
        <Grid item xs={12} md={4}>
          {/* Order Timeline - برای پیگیری پیشرفت سفارش */}
          {orderData && (
            <OrderTimeline
              currentStatus={orderData.status as any}
              orderCreatedAt={orderData.created_at}
              assignedAt={(orderData as any).assigned_at || (orderData.assigned_to ? orderData.updated_at : undefined)}
              designStartedAt={orderData.set_design?.created_at}
              readyToPrintAt={(orderData as any).ready_to_print_at || (orderData.status === 'ready_to_print' ? orderData.updated_at : undefined)}
              printedAt={(orderData as any).printed_at || workOrder.printed_at || (orderData.status === 'printed' ? orderData.updated_at : undefined)}
              deliveredAt={(orderData as any).delivered_at || workOrder.delivered_at || (orderData.status === 'delivered' ? orderData.updated_at : undefined)}
              customerApprovalStatus={orderData.customer_approval_status}
              setDesignStatus={orderData.set_design?.status}
            />
          )}

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                اطلاعات سفارش کار
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="وضعیت"
                    secondary={
                      <Chip
                        label={getStatusLabel(workOrder.status)}
                        color={getStatusColor(workOrder.status) as any}
                        size="small"
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="مشتری"
                    secondary={workOrder.customer_name}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="کارگاه"
                    secondary={workOrder.workshop_name}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="اولویت"
                    secondary={workOrder.priority}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="تاریخ ایجاد"
                    secondary={new Date(workOrder.created_at).toLocaleDateString('fa-IR')}
                  />
                </ListItem>
                {workOrder.due_date && (
                  <ListItem>
                    <ListItemText
                      primary="تاریخ سررسید"
                      secondary={new Date(workOrder.due_date).toLocaleDateString('fa-IR')}
                    />
                  </ListItem>
                )}
              </List>
            </CardContent>
          </Card>

          {/* Progress */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                پیشرفت
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="body2" sx={{ flexGrow: 1 }}>
                  تسک‌ها: {workOrder.completed_tasks_count} / {workOrder.tasks_count}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {Math.round((workOrder.completed_tasks_count / workOrder.tasks_count) * 100)}%
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '100%',
                  height: 8,
                  bgcolor: 'grey.200',
                  borderRadius: 1,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${(workOrder.completed_tasks_count / workOrder.tasks_count) * 100}%`,
                    height: '100%',
                    bgcolor: 'primary.main',
                    transition: 'width 0.3s ease',
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Tasks */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  تسک‌ها
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<CheckIcon />}
                    onClick={() => handleActionClick('complete')}
                    disabled={selectedTasks.length === 0}
                    size="small"
                  >
                    تکمیل ({selectedTasks.length})
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PlayIcon />}
                    onClick={() => handleActionClick('start')}
                    disabled={selectedTasks.length === 0}
                    size="small"
                  >
                    شروع ({selectedTasks.length})
                  </Button>
                </Box>
              </Box>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedTasks.length === tasks?.length && tasks.length > 0}
                          indeterminate={selectedTasks.length > 0 && selectedTasks.length < (tasks?.length || 0)}
                          onChange={handleSelectAll}
                        />
                      </TableCell>
                      <TableCell>نام تسک</TableCell>
                      <TableCell>مرحله</TableCell>
                      <TableCell>وضعیت</TableCell>
                      <TableCell>تکمیل شده</TableCell>
                      <TableCell>عملیات</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tasks?.map((task) => (
                      <TableRow key={task.id}>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedTasks.includes(task.id)}
                            onChange={() => handleTaskSelect(task.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {task.name}
                          </Typography>
                          {task.description && (
                            <Typography variant="caption" color="text.secondary">
                              {task.description}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getStageLabel(task.stage)}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getStatusLabel(task.status)}
                            color={getStatusColor(task.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            checked={task.completed}
                            disabled
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            {!task.completed && (
                              <Tooltip title="شروع">
                                <IconButton
                                  size="small"
                                  onClick={() => startTaskMutation.mutate(task.id)}
                                  disabled={startTaskMutation.isPending}
                                >
                                  <PlayIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {!task.completed && (
                              <Tooltip title="تکمیل">
                                <IconButton
                                  size="small"
                                  onClick={() => markTaskCompletedMutation.mutate(task.id)}
                                  disabled={markTaskCompletedMutation.isPending}
                                >
                                  <CheckIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Files */}
          {workOrder.order && workOrder.order.sections && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  فایل‌های طراحی
                </Typography>
                {workOrder.order.sections.map((section: any) => (
                  <Box key={section.id} sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      {section.location_name} - {section.color}
                    </Typography>
                    <FileManager
                      files={[
                        ...(section.customer_reference_image ? [{
                          id: `customer_${section.id}`,
                          name: section.customer_reference_image.split('/').pop() || 'تصویر مرجع',
                          url: section.customer_reference_image_url || '',
                          type: 'image/jpeg',
                          size: 0,
                          uploadedAt: section.created_at,
                          uploadedBy: workOrder.customer_name,
                        }] : []),
                        ...(section.final_design_file ? [{
                          id: `designer_${section.id}`,
                          name: section.final_design_file.split('/').pop() || 'فایل نهایی',
                          url: section.final_design_file_url || '',
                          type: 'application/pdf',
                          size: 0,
                          uploadedAt: section.updated_at,
                          uploadedBy: 'طراح',
                        }] : []),
                      ]}
                      onFileUpload={async (file, sectionId) => {
                        console.log('Upload file:', file, 'to section:', sectionId);
                      }}
                      onFileDelete={async (fileId) => {
                        console.log('Delete file:', fileId);
                      }}
                      sectionId={section.id.toString()}
                      sectionTitle={`${section.location_name} - ${section.color}`}
                      fileType="final_design"
                      disabled={false}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Action Dialog */}
      <Dialog
        open={actionDialog.open}
        onClose={() => setActionDialog({ open: false, type: null, taskIds: [] })}
      >
        <DialogTitle>
          {actionDialog.type === 'complete' && 'تکمیل تسک‌ها'}
          {actionDialog.type === 'start' && 'شروع تسک‌ها'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            آیا مطمئن هستید که می‌خواهید {actionDialog.taskIds.length} تسک را{' '}
            {actionDialog.type === 'complete' ? 'تکمیل' : 'شروع'} کنید؟
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialog({ open: false, type: null, taskIds: [] })}>
            لغو
          </Button>
          <Button
            onClick={handleActionConfirm}
            variant="contained"
            disabled={
              markTaskCompletedMutation.isPending ||
              startTaskMutation.isPending
            }
          >
            {(markTaskCompletedMutation.isPending ||
              startTaskMutation.isPending) && (
              <CircularProgress size={20} sx={{ mr: 1 }} />
            )}
            تأیید
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkshopOrderDetail;
