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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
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
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { setDesignApi } from '../../../services/api/setdesign';
import { ordersApi } from '../../../services/api/orders';
import { MainLayout } from '../../../app/layout/MainLayout';

interface SetDesign {
  id: string;
  user_template: {
    id: string;
    template_id: string;
    measurements: Record<string, any>;
    user: {
      id: string;
      username: string;
      first_name: string;
      last_name: string;
    };
  };
  status: 'pending' | 'in_progress' | 'review' | 'approved' | 'needs_revision' | 'done';
  assigned_to: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  preview_file?: string;
  output_file?: string;
  thumbnail?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  order?: {
    id: string;
    order_number: string;
    customer_name: string;
  };
}

const STATUS_STEPS = [
  { key: 'pending', label: 'در انتظار', description: 'منتظر شروع کار' },
  { key: 'in_progress', label: 'در حال انجام', description: 'در حال ست‌بندی' },
  { key: 'review', label: 'بررسی', description: 'منتظر بررسی' },
  { key: 'approved', label: 'تأیید شده', description: 'تأیید شده' },
  { key: 'needs_revision', label: 'نیاز به اصلاح', description: 'نیاز به تغییرات' },
  { key: 'done', label: 'انجام شده', description: 'تکمیل شده' },
];

const STATUS_COLORS = {
  pending: '#ffc107',
  in_progress: '#17a2b8',
  review: '#fd7e14',
  approved: '#28a745',
  needs_revision: '#dc3545',
  done: '#6c757d',
};

const SetDesignDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [setDesign, setSetDesign] = useState<SetDesign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Fetch set design data
  const { data: setDesignData, isLoading, error: setDesignError } = useQuery({
    queryKey: ['set-design', id],
    queryFn: () => setDesignApi.getSetDesign(id!),
    enabled: !!id,
  });

  // Fetch order data if available
  const { data: orderData } = useQuery({
    queryKey: ['order', setDesign?.order?.id],
    queryFn: () => ordersApi.getOrder(setDesign!.order!.id),
    enabled: !!setDesign?.order?.id,
  });

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ setDesignId, status, notes }: { setDesignId: string; status: string; notes?: string }) =>
      setDesignApi.updateSetDesign(setDesignId, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-design', id] });
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
      setShowStatusDialog(false);
      setNewStatus('');
      setNewNotes('');
    },
  });

  // Upload preview mutation
  const uploadPreviewMutation = useMutation({
    mutationFn: ({ setDesignId, file }: { setDesignId: string; file: File }) =>
      setDesignApi.uploadPreview(setDesignId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-design', id] });
      setSelectedFile(null);
    },
  });

  // Upload output mutation
  const uploadOutputMutation = useMutation({
    mutationFn: ({ setDesignId, file }: { setDesignId: string; file: File }) =>
      setDesignApi.uploadOutput(setDesignId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-design', id] });
      setSelectedFile(null);
    },
  });

  // Generate preview mutation
  const generatePreviewMutation = useMutation({
    mutationFn: (setDesignId: string) => setDesignApi.generatePreview(setDesignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-design', id] });
    },
  });

  // Generate output mutation
  const generateOutputMutation = useMutation({
    mutationFn: (setDesignId: string) => setDesignApi.generateOutput(setDesignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-design', id] });
    },
  });

  useEffect(() => {
    if (setDesignData) {
      const designData = (setDesignData as any)?.data || setDesignData;
      setSetDesign(designData);
      setLoading(false);
    }
    if (setDesignError) {
      setError(setDesignError instanceof Error ? setDesignError.message : 'خطای ناشناخته');
      setLoading(false);
    }
  }, [setDesignData, setDesignError]);

  const handleStatusChange = () => {
    if (id && newStatus) {
      updateStatusMutation.mutate({
        setDesignId: id,
        status: newStatus,
        notes: newNotes,
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'preview' | 'output') => {
    const file = event.target.files?.[0];
    if (file && id) {
      if (type === 'preview') {
        uploadPreviewMutation.mutate({ setDesignId: id, file });
      } else {
        uploadOutputMutation.mutate({ setDesignId: id, file });
      }
    }
  };

  const handleGeneratePreview = () => {
    if (id) {
      generatePreviewMutation.mutate(id);
    }
  };

  const handleGenerateOutput = () => {
    if (id) {
      generateOutputMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    return STATUS_COLORS[status as keyof typeof STATUS_COLORS] || '#6c757d';
  };

  const getStatusLabel = (status: string) => {
    const step = STATUS_STEPS.find(s => s.key === status);
    return step?.label || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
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

  if (error || setDesignError || !setDesign) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری ست‌بندی: {error || (setDesignError instanceof Error ? setDesignError.message : 'خطای ناشناخته') || 'ست‌بندی یافت نشد'}
        </Alert>
        <Button onClick={() => navigate('/sets')}>
          بازگشت به لیست ست‌بندی‌ها
        </Button>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate('/sets')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            ست‌بندی #{setDesign.id}
          </Typography>
          <Chip
            label={getStatusLabel(setDesign.status)}
            sx={{
              bgcolor: getStatusColor(setDesign.status),
              color: 'white',
            }}
          />
        </Box>

        <Grid container spacing={3}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Order Info */}
            {setDesign.order && (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  اطلاعات سفارش
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <AssignmentIcon sx={{ color: 'text.secondary' }} />
                  <Typography variant="body1">
                    سفارش #{setDesign.order.order_number} - {setDesign.order.customer_name}
                  </Typography>
                </Box>
              </Paper>
            )}

            {/* User Template Info */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                اطلاعات قالب کاربر
              </Typography>
              
              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  مشتری
                </Typography>
                <Typography>
                  {setDesign.user_template.user.first_name} {setDesign.user_template.user.last_name}
                </Typography>
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  شناسه قالب
                </Typography>
                <Typography>{setDesign.user_template.template_id}</Typography>
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  اندازه‌گیری‌ها
                </Typography>
                <Box component="pre" sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, fontSize: '0.875rem' }}>
                  {JSON.stringify(setDesign.user_template.measurements, null, 2)}
                </Box>
              </Box>
            </Paper>

            {/* Files Section */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                فایل‌ها
              </Typography>
              
              {/* Preview File */}
              <Box mb={3}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1">پیش‌نمایش</Typography>
                  <Box display="flex" gap={1}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<RefreshIcon />}
                      onClick={handleGeneratePreview}
                      disabled={generatePreviewMutation.isPending}
                    >
                      تولید خودکار
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      component="label"
                      startIcon={<UploadIcon />}
                    >
                      آپلود
                      <input
                        type="file"
                        hidden
                        accept="image/*,application/pdf"
                        onChange={(e) => handleFileUpload(e, 'preview')}
                      />
                    </Button>
                  </Box>
                </Box>
                
                {setDesign.preview_file ? (
                  <Box>
                    <img
                      src={setDesign.preview_file}
                      alt="پیش‌نمایش"
                      style={{ maxWidth: '100%', height: 'auto', borderRadius: 8 }}
                    />
                    <Button
                      size="small"
                      startIcon={<DownloadIcon />}
                      sx={{ mt: 1 }}
                    >
                      دانلود
                    </Button>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      p: 4,
                      textAlign: 'center',
                      border: '2px dashed #ccc',
                      borderRadius: 2,
                      color: 'text.secondary',
                    }}
                  >
                    <Typography>هیچ پیش‌نمایشی آپلود نشده است</Typography>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Output File */}
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1">فایل خروجی</Typography>
                  <Box display="flex" gap={1}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<RefreshIcon />}
                      onClick={handleGenerateOutput}
                      disabled={generateOutputMutation.isPending}
                    >
                      تولید خودکار
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      component="label"
                      startIcon={<UploadIcon />}
                    >
                      آپلود
                      <input
                        type="file"
                        hidden
                        accept="image/*,application/pdf"
                        onChange={(e) => handleFileUpload(e, 'output')}
                      />
                    </Button>
                  </Box>
                </Box>
                
                {setDesign.output_file ? (
                  <Box>
                    <img
                      src={setDesign.output_file}
                      alt="فایل خروجی"
                      style={{ maxWidth: '100%', height: 'auto', borderRadius: 8 }}
                    />
                    <Button
                      size="small"
                      startIcon={<DownloadIcon />}
                      sx={{ mt: 1 }}
                    >
                      دانلود
                    </Button>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      p: 4,
                      textAlign: 'center',
                      border: '2px dashed #ccc',
                      borderRadius: 2,
                      color: 'text.secondary',
                    }}
                  >
                    <Typography>هیچ فایل خروجی آپلود نشده است</Typography>
                  </Box>
                )}
              </Box>
            </Paper>

            {/* Status History */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                تاریخچه وضعیت
              </Typography>
              <Stepper orientation="vertical">
                {STATUS_STEPS.map((step, index) => (
                  <Step key={step.key} active={setDesign.status === step.key}>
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
            {/* Set Design Info */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                اطلاعات ست‌بندی
              </Typography>
              
              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  وضعیت
                </Typography>
                <Chip
                  label={getStatusLabel(setDesign.status)}
                  sx={{
                    bgcolor: getStatusColor(setDesign.status),
                    color: 'white',
                  }}
                />
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  اختصاص یافته به
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Avatar sx={{ width: 24, height: 24 }}>
                    {setDesign.assigned_to.first_name.charAt(0)}
                  </Avatar>
                  <Typography>
                    {setDesign.assigned_to.first_name} {setDesign.assigned_to.last_name}
                  </Typography>
                </Box>
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  تاریخ ایجاد
                </Typography>
                <Typography>{formatDate(setDesign.created_at)}</Typography>
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  آخرین بروزرسانی
                </Typography>
                <Typography>{formatDate(setDesign.updated_at)}</Typography>
              </Box>

              {setDesign.notes && (
                <Box mb={2}>
                  <Typography variant="subtitle2" color="text.secondary">
                    یادداشت‌ها
                  </Typography>
                  <Typography variant="body2">{setDesign.notes}</Typography>
                </Box>
              )}
            </Paper>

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
                >
                  تغییر وضعیت
                </Button>
                
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => navigate(`/sets/${id}/edit`)}
                >
                  ویرایش ست‌بندی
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
          <DialogTitle>تغییر وضعیت ست‌بندی</DialogTitle>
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
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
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

export default SetDesignDetailPage;
