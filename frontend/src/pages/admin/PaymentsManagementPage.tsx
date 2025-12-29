import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Receipt as ReceiptIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { paymentsApi, Payment } from '../../services/api/payments';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

const PaymentsManagementPage: React.FC = () => {
  const [filters, setFilters] = useState({
    status: '',
    method: '',
    gateway: '',
    start_date: '',
    end_date: '',
  });
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { data: paymentsData, isLoading, error, refetch } = useQuery({
    queryKey: ['payments', filters],
    queryFn: () => paymentsApi.getPayments({
      page_size: 50,
      ...filters,
    }),
  });

  const { data: summaryData } = useQuery({
    queryKey: ['payment-summary'],
    queryFn: () => paymentsApi.getPaymentSummary(),
  });

  const payments = paymentsData?.data?.results || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'failed':
        return 'error';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'default';
      case 'refunded':
        return 'info';
      default:
        return 'default';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'online':
        return '💳';
      case 'cash':
        return '💵';
      case 'bank_transfer':
        return '🏦';
      case 'check':
        return '📝';
      default:
        return '💰';
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount) + ' تومان';
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setDetailsOpen(true);
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    console.log('Export payments');
  };

  if (error) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          <Alert severity="error">
            خطا در بارگذاری پرداخت‌ها: {(error as any)?.message || 'خطای ناشناخته'}
          </Alert>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          مدیریت پرداخت‌ها
        </Typography>

        {/* Summary Cards */}
        {summaryData && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="success.main">
                    {formatAmount(summaryData?.data?.total_revenue || 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل درآمد
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="primary.main">
                    {summaryData?.data?.total_payments || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    تعداد پرداخت‌ها
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="success.main">
                    {summaryData?.data?.successful_payments || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    پرداخت‌های موفق
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="error.main">
                    {summaryData?.data?.failed_payments || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    پرداخت‌های ناموفق
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              فیلترها
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    label="وضعیت"
                  >
                    <MenuItem value="">همه</MenuItem>
                    <MenuItem value="success">موفق</MenuItem>
                    <MenuItem value="failed">ناموفق</MenuItem>
                    <MenuItem value="pending">در انتظار</MenuItem>
                    <MenuItem value="cancelled">لغو شده</MenuItem>
                    <MenuItem value="refunded">برگشت شده</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>روش</InputLabel>
                  <Select
                    value={filters.method}
                    onChange={(e) => handleFilterChange('method', e.target.value)}
                    label="روش"
                  >
                    <MenuItem value="">همه</MenuItem>
                    <MenuItem value="online">آنلاین</MenuItem>
                    <MenuItem value="cash">نقدی</MenuItem>
                    <MenuItem value="bank_transfer">حواله بانکی</MenuItem>
                    <MenuItem value="check">چک</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>درگاه</InputLabel>
                  <Select
                    value={filters.gateway}
                    onChange={(e) => handleFilterChange('gateway', e.target.value)}
                    label="درگاه"
                  >
                    <MenuItem value="">همه</MenuItem>
                    <MenuItem value="zarinpal">زرین‌پال</MenuItem>
                    <MenuItem value="nextpay">نکست‌پی</MenuItem>
                    <MenuItem value="idpay">آیدی‌پی</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="از تاریخ"
                  type="date"
                  value={filters.start_date}
                  onChange={(e) => handleFilterChange('start_date', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="تا تاریخ"
                  type="date"
                  value={filters.end_date}
                  onChange={(e) => handleFilterChange('end_date', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={() => refetch()}
                    size="small"
                  >
                    بروزرسانی
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={handleExport}
                    size="small"
                  >
                    خروجی
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Payments Table */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              لیست پرداخت‌ها
            </Typography>
            
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>شناسه</TableCell>
                      <TableCell>مبلغ</TableCell>
                      <TableCell>روش</TableCell>
                      <TableCell>وضعیت</TableCell>
                      <TableCell>درگاه</TableCell>
                      <TableCell>مشتری</TableCell>
                      <TableCell>تاریخ</TableCell>
                      <TableCell>عملیات</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">
                            #{payment.id}
                          </Typography>
                        </TableCell>
                        
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {formatAmount(payment.amount)}
                          </Typography>
                        </TableCell>
                        
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <span>{getMethodIcon(payment.method)}</span>
                            <Typography variant="body2">
                              {payment.method_display}
                            </Typography>
                          </Box>
                        </TableCell>
                        
                        <TableCell>
                          <Chip
                            label={payment.status_display}
                            color={getStatusColor(payment.status) as any}
                            size="small"
                          />
                        </TableCell>
                        
                        <TableCell>
                          <Typography variant="body2">
                            {payment.gateway_display || '-'}
                          </Typography>
                        </TableCell>
                        
                        <TableCell>
                          <Typography variant="body2">
                            {payment.payer_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            @{payment.payer_username}
                          </Typography>
                        </TableCell>
                        
                        <TableCell>
                          <Typography variant="body2">
                            {formatDistanceToNow(new Date(payment.created_at), {
                              addSuffix: true,
                              locale: faIR,
                            })}
                          </Typography>
                        </TableCell>
                        
                        <TableCell>
                          <Tooltip title="مشاهده جزئیات">
                            <IconButton
                              size="small"
                              onClick={() => handleViewDetails(payment)}
                            >
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>

        {/* Payment Details Dialog */}
        <Dialog
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            جزئیات پرداخت #{selectedPayment?.id}
          </DialogTitle>
          <DialogContent>
            {selectedPayment && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      مبلغ
                    </Typography>
                    <Typography variant="h6">
                      {formatAmount(selectedPayment.amount)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      وضعیت
                    </Typography>
                    <Chip
                      label={selectedPayment.status_display}
                      color={getStatusColor(selectedPayment.status) as any}
                    />
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      روش پرداخت
                    </Typography>
                    <Typography variant="body1">
                      {selectedPayment.method_display}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      درگاه
                    </Typography>
                    <Typography variant="body1">
                      {selectedPayment.gateway_display || '-'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      شناسه پیگیری
                    </Typography>
                    <Typography variant="body1" fontFamily="monospace">
                      {selectedPayment.ref_id || '-'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      تاریخ پرداخت
                    </Typography>
                    <Typography variant="body1">
                      {selectedPayment.paid_at
                        ? formatDistanceToNow(new Date(selectedPayment.paid_at), {
                            addSuffix: true,
                            locale: faIR,
                          })
                        : '-'}
                    </Typography>
                  </Box>
                </Box>
                
                {selectedPayment.description && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      توضیحات
                    </Typography>
                    <Typography variant="body1">
                      {selectedPayment.description}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailsOpen(false)}>
              بستن
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default PaymentsManagementPage;
