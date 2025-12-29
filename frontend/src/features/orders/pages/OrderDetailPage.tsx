import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  TextField,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  PersonAdd as AssignIcon,
  CheckCircle as ApproveIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';
import { setDesignApi } from '../../../services/api/setdesign';
import { paymentsApi } from '../../../services/api/payments';
import { useAuth } from '../../../contexts/AuthContext';
import { OrderStatus } from '../../../shared/types/orders.types';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, ROLES } from '../../../shared/constants';
import { AssignDesignerDialog } from '../components/AssignDesignerDialog';
import { PaymentButton } from '../../../components/payments/PaymentButton';
import { PaymentHistory } from '../../../components/payments/PaymentHistory';
import { PaymentForm } from '../../../components/payments/PaymentForm';
import { InvoiceGenerator } from '../../../components/payments/InvoiceGenerator';
import { FileManager } from '../../../components/files/FileManager';
import { CustomerApprovalDialog } from '../components/CustomerApprovalDialog';
import { OrderTimeline } from '../components/OrderTimeline';
import { ImageZoomViewer } from '../components/ImageZoomViewer';
import { OrderChat } from '../components/OrderChat';
import { EnhancedOrderTimeline } from '../components/EnhancedOrderTimeline';

// Status helpers removed in favor of centralized constants

const getApprovalColor = (status: string) => {
  switch (status) {
    case 'approved':
      return 'success';
    case 'rejected':
      return 'error';
    case 'needs_revision':
      return 'warning';
    case 'pending':
      return 'info';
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

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [reorderDialogOpen, setReorderDialogOpen] = useState(false);
  const [reorderReason, setReorderReason] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const queryClient = useQueryClient();

  // Fetch order details
  const { data: orderData, isLoading, error } = useQuery({
    queryKey: ['orders', id],
    queryFn: async () => {
      const response = await ordersApi.getOrder(id!);
      return response.data;
    },
    enabled: !!id,
  });
  const order = orderData;

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      ordersApi.updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', id] });
    },
  });

  // SetDesign mutations
  const createSetDesignMutation = useMutation({
    mutationFn: ({ orderId, templateId, measurements }: { orderId: string; templateId: string; measurements: Record<string, any> }) =>
      ordersApi.createSetDesign(orderId, { template_id: templateId, measurements }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', id] });
    },
  });

  const updateSetDesignStatusMutation = useMutation({
    mutationFn: ({ orderId, status, notes }: { orderId: string; status: string; notes?: string }) =>
      ordersApi.updateSetDesignStatus(orderId, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', id] });
    },
  });

  // Payment mutations
  const initiatePaymentMutation = useMutation({
    mutationFn: async ({ orderId, amount, description, method, gateway }: {
      orderId: string;
      amount: number;
      description: string;
      method: string;
      gateway?: string;
    }) => {
      if (method === 'online') {
        return await paymentsApi.initiatePayment({ order: orderId, amount, description });
      } else {
        return await paymentsApi.createCashPayment({ order: orderId, amount, description });
      }
    },
    onSuccess: (response: any) => {
      const paymentData = response?.data || response;
      if (paymentData?.payment_url) {
        window.location.href = paymentData.payment_url;
      } else {
        queryClient.invalidateQueries({ queryKey: ['orders', id] });
        setPaymentDialogOpen(false);
      }
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (reason: string) => ordersApi.createReorder(id!, { reason }),
    onSuccess: (response: any) => {
      toast.success('بازسفارش با موفقیت ایجاد شد');
      navigate(`/orders/${response.data.reorder_id}`);
    },
    onError: (error: any) => {
      toast.error('خطا در ایجاد بازسفارش: ' + (error.response?.data?.error || 'خطای ناشناخته'));
    }
  });

  const handleAssignDesigner = () => {
    setAssignDialogOpen(true);
  };

  const handleCustomerApproval = () => {
    setApprovalDialogOpen(true);
  };

  const handleStatusChange = (newStatus: OrderStatus) => {
    if (order) {
      updateStatusMutation.mutate({
        orderId: order.id,
        status: newStatus,
      });
    }
  };

  const handleCreateSetDesign = () => {
    if (order) {
      // For now, use template ID from order and empty measurements
      // In a real implementation, you'd have a form to collect measurements
      createSetDesignMutation.mutate({
        orderId: order.id,
        templateId: order.template.id,
        measurements: {},
      });
    }
  };

  const handleSetDesignStatusChange = (newStatus: string, notes?: string) => {
    if (order) {
      updateSetDesignStatusMutation.mutate({
        orderId: order.id,
        status: newStatus,
        notes,
      });
    }
  };

  const handlePaymentSubmit = (data: any) => {
    if (order) {
      initiatePaymentMutation.mutate({
        orderId: order.id,
        amount: data.amount,
        description: data.description,
        method: data.method,
        gateway: data.gateway,
      });
    }
  };

  const handleViewInvoice = (paymentId: string) => {
    // TODO: Fetch payment details and show invoice
    console.log('View invoice for payment:', paymentId);
  };

  const handleDownloadInvoice = (paymentId: string) => {
    // TODO: Download invoice
    console.log('Download invoice for payment:', paymentId);
  };

  const handleReorder = () => {
    reorderMutation.mutate(reorderReason);
    setReorderDialogOpen(false);
  };

  const userRole = user?.current_role?.name;
  const isAdminOrOwner = userRole === ROLES.ADMIN || userRole === ROLES.BUSINESS_OWNER;
  const canAssignDesigner = isAdminOrOwner || userRole === ROLES.OPERATOR;
  const canApprove = order?.customer.id === user?.id && order?.status === 'ready_for_review';
  const canUploadFile = (order?.assigned_designer?.id === user?.id || order?.assigned_to?.id === user?.id) &&
    (order?.status === 'designer_assigned' || order?.status === 'setdesign_in_progress');
  const canCreateSetDesign = isAdminOrOwner || userRole === ROLES.SET_DESIGNER;
  const canManageSetDesign = isAdminOrOwner || userRole === ROLES.SET_DESIGNER;
  const canViewAllOrders = isAdminOrOwner;
  const canReorder = order?.set_design?.status === 'approved' || order?.set_design?.status === 'done';

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !order) {
    return (
      <Alert severity="error">
        خطا در بارگذاری سفارش: {error instanceof Error ? error.message : 'سفارش یافت نشد'}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/orders')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4">
          سفارش #{order.id}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="h6">
                  اطلاعات سفارش
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip
                    label={ORDER_STATUS_LABELS[order.status as OrderStatus]}
                    color={ORDER_STATUS_COLORS[order.status as OrderStatus]}
                  />
                  <Chip
                    label={getApprovalLabel(order.customer_approval_status)}
                    color={getApprovalColor(order.customer_approval_status) as any}
                  />
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    مشتری
                  </Typography>
                  <Typography variant="body1">
                    {order.customer.first_name && order.customer.last_name
                      ? `${order.customer.first_name} ${order.customer.last_name}`
                      : order.customer.username}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    قالب
                  </Typography>
                  <Typography variant="body1">
                    {order.template.title}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    نوع سفارش
                  </Typography>
                  <Typography variant="body1">
                    {order.order_type === 'online' ? 'آنلاین' :
                      order.order_type === 'onsite' ? 'حضوری' : 'تلفنی'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    مبلغ کل
                  </Typography>
                  <Typography variant="body1" color="primary">
                    {order.total_amount.toLocaleString()} تومان
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      وضعیت پرداخت:
                    </Typography>
                    <Chip
                      label={order.payment_status === 'unpaid' ? 'پرداخت نشده' :
                        order.payment_status === 'partial' ? 'پرداخت جزئی' : 'پرداخت شده'}
                      color={order.payment_status === 'unpaid' ? 'error' :
                        order.payment_status === 'partial' ? 'warning' : 'success'}
                    />
                    {order.payment_status !== 'paid' && (
                      <PaymentButton
                        orderId={order.id}
                        totalAmount={order.total_amount}
                        paymentStatus={order.payment_status as 'unpaid' | 'partial' | 'paid'}
                        onPaymentSuccess={() => {
                          queryClient.invalidateQueries({ queryKey: ['orders', id] });
                        }}
                      />
                    )}
                  </Box>
                </Grid>

                {order.assigned_to && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      طراح اختصاص‌یافته
                    </Typography>
                    <Typography variant="body1">
                      {order.assigned_to.first_name && order.assigned_to.last_name
                        ? `${order.assigned_to.first_name} ${order.assigned_to.last_name}`
                        : order.assigned_to.username}
                    </Typography>
                  </Grid>
                )}

                {order.due_date && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      تاریخ تحویل
                    </Typography>
                    <Typography variant="body1">
                      {new Date(order.due_date).toLocaleDateString('fa-IR')}
                    </Typography>
                  </Grid>
                )}

                {order.notes && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      یادداشت‌ها
                    </Typography>
                    <Typography variant="body1">
                      {order.notes}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                بخش‌های سفارش
              </Typography>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>بخش</TableCell>
                      <TableCell>موقعیت چاپ</TableCell>
                      <TableCell>رنگ</TableCell>
                      <TableCell>اندازه‌ها</TableCell>
                      <TableCell>یادداشت</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.sections.map((section, index) => (
                      <TableRow key={section.id}>
                        <TableCell>
                          بخش {index + 1}
                        </TableCell>
                        <TableCell>
                          <Chip label={(section.section || section.location)?.name || 'نامشخص'} size="small" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={section.color}
                            size="small"
                            sx={{
                              backgroundColor: section.color === 'سفید' ? '#f5f5f5' :
                                section.color === 'سیاه' ? '#333' :
                                  section.color === 'قرمز' ? '#f44336' :
                                    section.color === 'آبی' ? '#2196f3' :
                                      section.color === 'سبز' ? '#4caf50' :
                                        section.color === 'زرد' ? '#ffeb3b' :
                                          section.color === 'نارنجی' ? '#ff9800' :
                                            section.color === 'بنفش' ? '#9c27b0' :
                                              section.color === 'صورتی' ? '#e91e63' :
                                                section.color === 'قهوه‌ای' ? '#795548' :
                                                  section.color === 'خاکستری' ? '#9e9e9e' :
                                                    section.color === 'کرم' ? '#f3e5ab' :
                                                      section.color === 'طلایی' ? '#ffd700' :
                                                        section.color === 'نقره‌ای' ? '#c0c0c0' : '#f5f5f5',
                              color: section.color === 'سفید' || section.color === 'زرد' || section.color === 'کرم' ? '#000' : '#fff'
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          {section.sizes.map((size, sizeIndex) => (
                            <Chip
                              key={sizeIndex}
                              label={`${size.size}: ${size.quantity}`}
                              size="small"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          ))}
                        </TableCell>
                        <TableCell>
                          {section.notes || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* SetDesign Section */}
          {order.set_design && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6">
                    ست‌بندی
                  </Typography>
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
                  />
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      شناسه ست‌بندی
                    </Typography>
                    <Typography variant="body1">
                      {order.set_design.id}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      تاریخ ایجاد
                    </Typography>
                    <Typography variant="body1">
                      {new Date(order.set_design.created_at).toLocaleDateString('fa-IR')}
                    </Typography>
                  </Grid>

                  {order.set_design.preview_file && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        پیش‌نمایش (برای زوم، روی تصویر کلیک کنید)
                      </Typography>
                      <Box sx={{ textAlign: 'center' }}>
                        <ImageZoomViewer
                          imageUrl={order.set_design.preview_file}
                          alt="پیش‌نمایش ست‌بندی"
                        />
                      </Box>
                    </Grid>
                  )}

                  {order.set_design.output_file && (
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        <Button
                          variant="outlined"
                          startIcon={<DownloadIcon />}
                          href={order.set_design.output_file}
                          download
                        >
                          دانلود فایل نهایی
                        </Button>
                      </Box>
                    </Grid>
                  )}

                  {canManageSetDesign && (
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        {order.set_design.status === 'pending' && (
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={() => handleSetDesignStatusChange('in_progress')}
                            disabled={updateSetDesignStatusMutation.isPending}
                          >
                            شروع ست‌بندی
                          </Button>
                        )}
                        {order.set_design.status === 'in_progress' && (
                          <Button
                            variant="contained"
                            color="warning"
                            onClick={() => handleSetDesignStatusChange('review')}
                            disabled={updateSetDesignStatusMutation.isPending}
                          >
                            ارسال برای بررسی
                          </Button>
                        )}
                        {order.set_design.status === 'review' && (
                          <>
                            <Button
                              variant="contained"
                              color="success"
                              onClick={() => handleSetDesignStatusChange('approved')}
                              disabled={updateSetDesignStatusMutation.isPending}
                            >
                              تأیید
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              onClick={() => handleSetDesignStatusChange('in_progress', 'نیاز به اصلاح')}
                              disabled={updateSetDesignStatusMutation.isPending}
                            >
                              نیاز به اصلاح
                            </Button>
                          </>
                        )}
                        {order.set_design.status === 'approved' && (
                          <Button
                            variant="contained"
                            color="success"
                            onClick={() => handleSetDesignStatusChange('done')}
                            disabled={updateSetDesignStatusMutation.isPending}
                          >
                            تکمیل ست‌بندی
                          </Button>
                        )}
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Payment Section */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  پرداخت‌ها
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<PaymentIcon />}
                  onClick={() => setPaymentDialogOpen(true)}
                >
                  پرداخت جدید
                </Button>
              </Box>

              <PaymentHistory
                payments={(order.payments || []) as any}
                onViewInvoice={handleViewInvoice}
                onDownloadInvoice={handleDownloadInvoice}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          {/* Enhanced Order Timeline - برای پیگیری پیشرفت سفارش */}
          <EnhancedOrderTimeline
            status={order.status}
            customerApprovalStatus={order.customer_approval_status}
            setDesignStatus={order.set_design?.status}
            paymentStatus={order.payment_status}
            orderCreatedAt={order.created_at}
            assignedAt={(order as any).assigned_at || (order.assigned_to ? order.updated_at : undefined)}
            designStartedAt={order.set_design?.created_at}
            readyToPrintAt={(order as any).ready_to_print_at || (order.status === 'ready_to_print' ? order.updated_at : undefined)}
            printedAt={(order as any).printed_at || (order.status === 'printed' ? order.updated_at : undefined)}
            deliveredAt={(order as any).delivered_at || (order.status === 'delivered' ? order.updated_at : undefined)}
            customerApprovedAt={(order as any).customer_approved_at}
            paymentCompletedAt={order.payments?.find((p: any) => p.status === 'success')?.paid_at}
          />

          {/* Order Chat */}
          <Box sx={{ mt: 3 }}>
            <OrderChat
              orderId={order.id}
            />
          </Box>

          <Card sx={{ mb: 3, mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                عملیات
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {canAssignDesigner && !order.assigned_to && (
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<AssignIcon />}
                    onClick={handleAssignDesigner}
                  >
                    اختصاص طراح
                  </Button>
                )}

                {canApprove && (
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<ApproveIcon />}
                    onClick={handleCustomerApproval}
                  >
                    تأیید طرح
                  </Button>
                )}

                {order.final_file && (
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    href={order.final_file}
                    download
                  >
                    دانلود فایل نهایی
                  </Button>
                )}

                {canUploadFile && (
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    onClick={() => {/* Handle upload */ }}
                  >
                    آپلود فایل نهایی
                  </Button>
                )}

                {canCreateSetDesign && !order.set_design && (
                  <Button
                    fullWidth
                    variant="contained"
                    color="secondary"
                    startIcon={<EditIcon />}
                    onClick={handleCreateSetDesign}
                    disabled={createSetDesignMutation.isPending}
                  >
                    {createSetDesignMutation.isPending ? 'در حال ایجاد...' : 'ایجاد ست‌بندی'}
                  </Button>
                )}

                {canReorder && (
                  <Button
                    fullWidth
                    variant="contained"
                    color="secondary"
                    onClick={() => setReorderDialogOpen(true)}
                    startIcon={<EditIcon />} // Reusing EditIcon for now or import RestartAltIcon
                  >
                    سفارش مجدد (Reorder)
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>

          <Dialog open={reorderDialogOpen} onClose={() => setReorderDialogOpen(false)}>
            <DialogTitle>سفارش مجدد</DialogTitle>
            <DialogContent>
              <Typography gutterBottom>
                آیا مطمئن هستید که می‌خواهید از این سفارش یک کپی جدید ایجاد کنید؟
              </Typography>
              <TextField
                autoFocus
                margin="dense"
                label="دلیل یا یادداشت (اختیاری)"
                fullWidth
                variant="outlined"
                value={reorderReason}
                onChange={(e) => setReorderReason(e.target.value)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setReorderDialogOpen(false)}>انصراف</Button>
              <Button onClick={handleReorder} variant="contained" color="primary">
                تأیید و ایجاد
              </Button>
            </DialogActions>
          </Dialog>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                تاریخچه
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    ایجاد شده
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(order.created_at).toLocaleDateString('fa-IR')}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    آخرین بروزرسانی
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(order.updated_at).toLocaleDateString('fa-IR')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                تاریخچه پرداخت‌ها
              </Typography>
              <PaymentHistory
                payments={(order.payments || []) as any}
                isLoading={false}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* File Management */}
        {order.sections && order.sections.length > 0 && (
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {order.sections.map((section) => (
              <Grid item xs={12} key={section.id}>
                <FileManager
                  files={[
                    ...(section.customer_reference_image ? [{
                      id: `customer_${section.id}`,
                      name: section.customer_reference_image.split('/').pop() || 'تصویر مرجع',
                      url: section.customer_reference_image_url || '',
                      type: 'image/jpeg',
                      size: 0,
                      uploadedAt: section.created_at,
                      uploadedBy: order.customer.username,
                    }] : []),
                    ...(section.final_design_file ? [{
                      id: `designer_${section.id}`,
                      name: section.final_design_file.split('/').pop() || 'فایل نهایی',
                      url: section.final_design_file_url || '',
                      type: 'application/pdf',
                      size: 0,
                      uploadedAt: section.updated_at,
                      uploadedBy: order.assigned_to?.username || 'طراح',
                    }] : []),
                  ]}
                  onFileUpload={async (file, sectionId) => {
                    // TODO: Implement file upload
                    console.log('Upload file:', file, 'to section:', sectionId);
                  }}
                  onFileDelete={async (fileId) => {
                    // TODO: Implement file delete
                    console.log('Delete file:', fileId);
                  }}
                  sectionId={section.id.toString()}
                  sectionTitle={`${(section.section || section.location)?.name || 'نامشخص'} - ${section.color}`}
                  fileType="customer_reference"
                  disabled={!canUploadFile}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Grid>

      <AssignDesignerDialog
        open={assignDialogOpen}
        onClose={() => setAssignDialogOpen(false)}
        orderId={order.id}
        currentDesigner={order.assigned_to}
      />

      <CustomerApprovalDialog
        open={approvalDialogOpen}
        onClose={() => setApprovalDialogOpen(false)}
        order={order}
      />

      {/* Payment Form Dialog */}
      <Dialog
        open={paymentDialogOpen}
        onClose={() => setPaymentDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          پرداخت جدید
        </DialogTitle>
        <DialogContent>
          {order && (
            <PaymentForm
              orderId={order.id}
              totalAmount={order.total_amount}
              paidAmount={order.payments?.reduce((sum, payment) =>
                payment.status === 'success' ? sum + payment.amount : sum, 0) || 0}
              onSubmit={handlePaymentSubmit}
              isLoading={initiatePaymentMutation.isPending}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialogOpen(false)}>
            انصراف
          </Button>
        </DialogActions>
      </Dialog>

      {/* Invoice Dialog */}
      {
        selectedPayment && (
          <Dialog
            open={invoiceDialogOpen}
            onClose={() => setInvoiceDialogOpen(false)}
            maxWidth="lg"
            fullWidth
          >
            <DialogTitle>
              فاکتور پرداخت
            </DialogTitle>
            <DialogContent>
              <InvoiceGenerator
                data={{
                  invoiceNumber: `INV-${selectedPayment.id}`,
                  orderId: selectedPayment.order,
                  customerName: selectedPayment.payer_name || 'نامشخص',
                  customerPhone: '09123456789',
                  customerEmail: selectedPayment.payer_username || 'نامشخص',
                  orderDate: new Date(selectedPayment.created_at).toLocaleDateString('fa-IR'),
                  paymentDate: selectedPayment.paid_at ?
                    new Date(selectedPayment.paid_at).toLocaleDateString('fa-IR') : 'نامشخص',
                  items: [{
                    name: selectedPayment.order_title || 'سفارش چاپ',
                    quantity: 1,
                    unitPrice: selectedPayment.amount,
                    totalPrice: selectedPayment.amount,
                  }],
                  subtotal: selectedPayment.amount,
                  tax: 0,
                  total: selectedPayment.amount,
                  paymentMethod: selectedPayment.method_display,
                  paymentStatus: selectedPayment.status_display,
                  notes: selectedPayment.description,
                }}
                onDownload={(pdfBlob) => {
                  const url = URL.createObjectURL(pdfBlob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `invoice-${selectedPayment.id}.pdf`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                onPrint={() => setInvoiceDialogOpen(false)}
                onShare={() => setInvoiceDialogOpen(false)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setInvoiceDialogOpen(false)}>
                بستن
              </Button>
            </DialogActions>
          </Dialog>
        )
      }
    </Box >
  );
};

export default OrderDetailPage;