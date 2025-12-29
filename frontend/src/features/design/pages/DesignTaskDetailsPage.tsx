import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Alert,
  CircularProgress,
  Chip,
  Avatar,
  Divider,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Send as SendIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  AttachFile as AttachFileIcon,
  Comment as CommentIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
    file_size: number;
    file_type: string;
    uploaded_at: string;
    is_primary: boolean;
  }>;
  created_at: string;
  updated_at: string;
  due_date?: string;
  notes?: string;
  order?: {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    customer_email?: string;
  };
  order_item?: {
    id: string;
    item_type: string;
    quantity: number;
    specifications: any;
  };
}

interface DesignVersion {
  id: string;
  file_id: string;
  file_name: string;
  description: string;
  uploaded_at: string;
  uploaded_by: string;
}

const STATUS_STEPS = [
  { key: 'DRAFT', label: 'پیش‌نویس', description: 'تسک در حال کار' },
  { key: 'SUBMITTED', label: 'ارسال شده', description: 'منتظر بررسی' },
  { key: 'CUSTOMER_REVIEW', label: 'بررسی مشتری', description: 'در انتظار تأیید مشتری' },
  { key: 'APPROVED', label: 'تأیید شده', description: 'تأیید شده توسط مشتری' },
  { key: 'NEEDS_CHANGES', label: 'نیاز به اصلاح', description: 'نیاز به تغییرات' },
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

const DesignTaskDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [task, setTask] = useState<DesignTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [newDescription, setNewDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [designVersions, setDesignVersions] = useState<DesignVersion[]>([]);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  // Fetch design task
  const { data: taskResponse, isLoading, error: taskError } = useQuery({
    queryKey: ['design-task', id],
    queryFn: async () => {
      const response = await designsApi.getDesignTask(id!);
      return response?.data || response;
    },
    enabled: !!id,
  });

  const taskData = taskResponse;

  // Update task status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ taskId, status, notes }: { taskId: string; status: string; notes?: string }) =>
      designsApi.updateDesignTaskStatus(taskId, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['design-task', id] });
      queryClient.invalidateQueries({ queryKey: ['design-tasks'] });
      setShowStatusDialog(false);
    },
  });

  // Upload file mutation
  const uploadFileMutation = useMutation({
    mutationFn: ({ taskId, file, description }: { taskId: string; file: File; description: string }) =>
      designsApi.uploadDesignFile(taskId, file, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['design-task', id] });
      setSelectedFile(null);
      setNewDescription('');
    },
  });

  useEffect(() => {
    if (taskData) {
      setTask(taskData as DesignTask);
      setLoading(false);
    }
    if (taskError) {
      setError(taskError instanceof Error ? taskError.message : 'خطای ناشناخته');
      setLoading(false);
    }
  }, [taskData, taskError]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadFile = () => {
    if (selectedFile && id) {
      uploadFileMutation.mutate({
        taskId: id,
        file: selectedFile,
        description: newDescription,
      });
    }
  };

  const handleStatusChange = () => {
    if (id && newStatus) {
      updateStatusMutation.mutate({
        taskId: id,
        status: newStatus,
        notes: newDescription,
      });
    }
  };

  const getStatusColor = (status: string) => {
    const step = STATUS_STEPS.find(s => s.key === status);
    switch (status) {
      case 'DRAFT': return '#6c757d';
      case 'SUBMITTED': return '#17a2b8';
      case 'CUSTOMER_REVIEW': return '#ffc107';
      case 'APPROVED': return '#28a745';
      case 'NEEDS_CHANGES': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusLabel = (status: string) => {
    const step = STATUS_STEPS.find(s => s.key === status);
    return step?.label || status;
  };

  const getPriorityColor = (priority: string) => {
    return PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || '#6c757d';
  };

  const getPriorityLabel = (priority: string) => {
    return PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS] || priority;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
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

  if (error || taskError || !task) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری تسک: {error || (taskError instanceof Error ? taskError.message : 'تسک یافت نشد')}
        </Alert>
        <Button onClick={() => navigate('/design/tasks')}>
          بازگشت به تابلوی وظایف
        </Button>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate('/design/tasks')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            {task.title}
          </Typography>
          <Chip
            label={getStatusLabel(task.status)}
            sx={{
              bgcolor: getStatusColor(task.status),
              color: 'white',
            }}
          />
        </Box>

        <Grid container spacing={3}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Task Description */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                توضیحات تسک
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {task.description}
              </Typography>
            </Paper>

            {/* Design Files */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  فایل‌های طراحی
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  component="label"
                  disabled={uploading}
                >
                  آپلود فایل
                  <input
                    type="file"
                    hidden
                    accept="image/*,application/pdf,.svg"
                    onChange={handleFileUpload}
                  />
                </Button>
              </Box>

              {/* Upload Form */}
              {selectedFile && (
                <Card sx={{ mb: 2, bgcolor: 'action.hover' }}>
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom>
                      فایل انتخاب شده: {selectedFile.name}
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      placeholder="توضیحات فایل (اختیاری)"
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      sx={{ mb: 2 }}
                    />
                    <Box display="flex" gap={1}>
                      <Button
                        variant="contained"
                        onClick={handleUploadFile}
                        disabled={uploadFileMutation.isPending}
                      >
                        {uploadFileMutation.isPending ? 'در حال آپلود...' : 'آپلود'}
                      </Button>
                      <Button
                        variant="outlined"
                        onClick={() => setSelectedFile(null)}
                      >
                        انصراف
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              )}

              {/* Files List */}
              {task.design_files && task.design_files.length > 0 ? (
                <List>
                  {task.design_files.map((file) => (
                    <ListItem key={file.id} divider>
                      <ListItemIcon>
                        <AttachFileIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={file.file_name}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {formatFileSize(file.file_size)} • {formatDate(file.uploaded_at)}
                            </Typography>
                            {file.is_primary && (
                              <Chip label="اصلی" size="small" color="primary" />
                            )}
                          </Box>
                        }
                      />
                      <Box>
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DownloadIcon />
                        </IconButton>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Box
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    color: 'text.secondary',
                    border: '2px dashed #ccc',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="body2">
                    هیچ فایلی آپلود نشده است
                  </Typography>
                </Box>
              )}
            </Paper>

            {/* Status History */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                تاریخچه وضعیت
              </Typography>
              <Stepper orientation="vertical">
                {STATUS_STEPS.map((step, index) => (
                  <Step key={step.key} active={task.status === step.key}>
                    <StepLabel>
                      {step.label}
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        {step.description}
                      </Typography>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Paper>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            {/* Task Info */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                اطلاعات تسک
              </Typography>
              
              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  اولویت
                </Typography>
                <Chip
                  label={getPriorityLabel(task.priority)}
                  sx={{
                    bgcolor: getPriorityColor(task.priority),
                    color: 'white',
                  }}
                />
              </Box>

              {task.due_date && (
                <Box mb={2}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تاریخ موعد
                  </Typography>
                  <Typography
                    color={isOverdue(task.due_date) ? 'error.main' : 'text.primary'}
                    fontWeight={isOverdue(task.due_date) ? 'bold' : 'normal'}
                  >
                    {formatDate(task.due_date)}
                    {isOverdue(task.due_date) && ' (گذشته)'}
                  </Typography>
                </Box>
              )}

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  تاریخ ایجاد
                </Typography>
                <Typography>{formatDate(task.created_at)}</Typography>
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  آخرین بروزرسانی
                </Typography>
                <Typography>{formatDate(task.updated_at)}</Typography>
              </Box>
            </Paper>

            {/* Order Info */}
            {task.order && (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  اطلاعات سفارش
                </Typography>
                
                <Box mb={1}>
                  <Typography variant="subtitle2" color="text.secondary">
                    شماره سفارش
                  </Typography>
                  <Typography>#{task.order.order_number}</Typography>
                </Box>

                <Box mb={1}>
                  <Typography variant="subtitle2" color="text.secondary">
                    مشتری
                  </Typography>
                  <Typography>{task.order.customer_name}</Typography>
                </Box>

                <Box mb={1}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تلفن
                  </Typography>
                  <Typography>{task.order.customer_phone}</Typography>
                </Box>

                {task.order.customer_email && (
                  <Box mb={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      ایمیل
                    </Typography>
                    <Typography>{task.order.customer_email}</Typography>
                  </Box>
                )}
              </Paper>
            )}

            {/* Order Item Info */}
            {task.order_item && (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  آیتم سفارش
                </Typography>
                
                <Box mb={1}>
                  <Typography variant="subtitle2" color="text.secondary">
                    نوع آیتم
                  </Typography>
                  <Typography>{task.order_item.item_type}</Typography>
                </Box>

                <Box mb={1}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تعداد
                  </Typography>
                  <Typography>{task.order_item.quantity}</Typography>
                </Box>
              </Paper>
            )}

            {/* Actions */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                عملیات
              </Typography>
              
              <Box display="flex" flexDirection="column" gap={1}>
                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  onClick={() => setShowStatusDialog(true)}
                  disabled={task.status === 'APPROVED'}
                >
                  تغییر وضعیت
                </Button>
                
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => navigate(`/design/tasks/${id}/edit`)}
                >
                  ویرایش تسک
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Status Change Dialog */}
        <Dialog
          open={showStatusDialog}
          onClose={() => setShowStatusDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>تغییر وضعیت تسک</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>وضعیت جدید</InputLabel>
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                label="وضعیت جدید"
              >
                {STATUS_STEPS.map((step) => (
                  <MenuItem key={step.key} value={step.key}>
                    {step.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              multiline
              rows={3}
              label="یادداشت (اختیاری)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowStatusDialog(false)}>
              انصراف
            </Button>
            <Button
              onClick={handleStatusChange}
              variant="contained"
              disabled={updateStatusMutation.isPending || !newStatus}
            >
              {updateStatusMutation.isPending ? 'در حال تغییر...' : 'تغییر وضعیت'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default DesignTaskDetailsPage;
