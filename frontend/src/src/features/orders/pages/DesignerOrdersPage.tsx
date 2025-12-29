import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';
import { useAuth } from '../../../contexts/AuthContext';

interface DesignerOrder {
  id: string;
  customer: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
  };
  template: {
    id: string;
    title: string;
  };
  status: string;
  customer_approval_status: string;
  final_file?: string;
  sections: Array<{
    id: string;
    location: {
      name: string;
    };
    color: string;
    notes?: string;
    sizes: Array<{
      size: string;
      quantity: number;
    }>;
  }>;
  created_at: string;
  due_date?: string;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'designer_assigned':
      return 'info';
    case 'setdesign_in_progress':
      return 'warning';
    case 'ready_for_review':
      return 'success';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'designer_assigned':
      return 'تخصیص یافته';
    case 'setdesign_in_progress':
      return 'در حال طراحی';
    case 'ready_for_review':
      return 'آماده چاپ';
    default:
      return status;
  }
};

const getApprovalColor = (status: string) => {
  switch (status) {
    case 'approved':
      return 'success';
    case 'rejected':
      return 'error';
    case 'needs_revision':
      return 'warning';
    default:
      return 'default';
  }
};

const getApprovalLabel = (status: string) => {
  switch (status) {
    case 'approved':
      return 'تأیید شده';
    case 'rejected':
      return 'رد شده';
    case 'needs_revision':
      return 'نیاز به اصلاح';
    case 'pending':
      return 'در انتظار';
    default:
      return status;
  }
};

const DesignerOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DesignerOrder | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  // Fetch assigned orders
  const { data: ordersResponse, isLoading: ordersLoading, error: ordersError } = useQuery({
    queryKey: ['orders', 'assigned'],
    queryFn: async () => {
      const response = await ordersApi.getOrders({ assigned_to: user?.id });
      return response.data;
    },
  });

  const orders = ordersResponse?.results || [];

  // Upload final file mutation
  const uploadFileMutation = useMutation({
    mutationFn: ({ orderId, file }: { orderId: string; file: File }) =>
      ordersApi.uploadFinalFile(orderId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setUploadDialogOpen(false);
      setSelectedOrder(null);
      setUploadFile(null);
    },
  });

  const handleUploadClick = (order: DesignerOrder) => {
    setSelectedOrder(order);
    setUploadDialogOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedOrder && uploadFile) {
      uploadFileMutation.mutate({
        orderId: selectedOrder.id,
        file: uploadFile,
      });
    }
  };

  const filteredOrders = orders.filter(order => {
    switch (activeTab) {
      case 0: // All
        return true;
      case 1: // Assigned
        return order.status === 'designer_assigned';
      case 2: // Designing
        return order.status === 'setdesign_in_progress';
      case 3: // Ready to Print
        return order.status === 'ready_for_review';
      default:
        return true;
    }
  });

  if (ordersLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (ordersError) {
    return (
      <Alert severity="error">
        خطا در بارگذاری سفارشات: {ordersError instanceof Error ? ordersError.message : 'خطای ناشناخته'}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          سفارشات اختصاص‌یافته
        </Typography>
      </Box>

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="همه" />
          <Tab label="تخصیص یافته" />
          <Tab label="در حال طراحی" />
          <Tab label="آماده چاپ" />
        </Tabs>
      </Paper>

      {filteredOrders.length === 0 ? (
        <Alert severity="info">
          هیچ سفارشی یافت نشد.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {filteredOrders.map((order) => (
            <Grid item xs={12} md={6} lg={4} key={order.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" component="h2">
                      سفارش #{order.id}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip
                        label={getStatusLabel(order.status)}
                        color={getStatusColor(order.status) as any}
                        size="small"
                      />
                      <Chip
                        label={getApprovalLabel(order.customer_approval_status)}
                        color={getApprovalColor(order.customer_approval_status) as any}
                        size="small"
                      />
                    </Box>
                  </Box>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    مشتری: {order.customer.first_name && order.customer.last_name
                      ? `${order.customer.first_name} ${order.customer.last_name}`
                      : order.customer.username}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    قالب: {order.template.title}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    تعداد بخش‌ها: {order.sections.length}
                  </Typography>

                  {order.due_date && (
                    <Typography variant="body2" color="text.secondary">
                      تاریخ تحویل: {new Date(order.due_date).toLocaleDateString('fa-IR')}
                    </Typography>
                  )}

                  {order.final_file && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                      فایل نهایی آپلود شده است
                    </Alert>
                  )}
                </CardContent>

                <CardActions>
                  <Button
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => {/* Navigate to order detail */ }}
                  >
                    مشاهده
                  </Button>

                  {order.status === 'designer_assigned' || order.status === 'setdesign_in_progress' ? (
                    <Button
                      size="small"
                      startIcon={<UploadIcon />}
                      onClick={() => handleUploadClick(order as any)}
                    >
                      آپلود فایل
                    </Button>
                  ) : null}

                  {order.final_file && (
                    <Button
                      size="small"
                      startIcon={<DownloadIcon />}
                      href={order.final_file}
                      download
                    >
                      دانلود
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          آپلود فایل نهایی
        </DialogTitle>

        <DialogContent>
          {selectedOrder && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                سفارش #{selectedOrder.id} - {selectedOrder.template.title}
              </Typography>
            </Box>
          )}

          <TextField
            fullWidth
            type="file"
            inputProps={{ accept: '.pdf,.jpg,.jpeg,.png,.ai,.psd' }}
            onChange={handleFileChange}
            sx={{ mt: 2 }}
          />

          {uploadFile && (
            <Alert severity="info" sx={{ mt: 2 }}>
              فایل انتخاب شده: {uploadFile.name}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>
            انصراف
          </Button>
          <Button
            onClick={handleUpload}
            variant="contained"
            disabled={!uploadFile || uploadFileMutation.isPending}
          >
            {uploadFileMutation.isPending ? 'در حال آپلود...' : 'آپلود'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DesignerOrdersPage;
