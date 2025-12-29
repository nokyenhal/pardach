import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { paymentsApi, Payment } from '../services/api/payments';
import { PaymentHistory } from '../components/payments/PaymentHistory';
import { InvoiceGenerator } from '../components/payments/InvoiceGenerator';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`payment-tabpanel-${index}`}
      aria-labelledby={`payment-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const PaymentHistoryPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    method: '',
    gateway: '',
    start_date: '',
    end_date: '',
    search: '',
  });
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);

  // Fetch payments
  const { data: paymentsData, isLoading, error, refetch } = useQuery({
    queryKey: ['payments', filters],
    queryFn: () => paymentsApi.getPayments(filters),
  });

  const payments = paymentsData?.data?.results || [];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    const statuses = ['', 'success', 'pending', 'failed', 'cancelled', 'refunded'];
    setFilters(prev => ({ ...prev, status: statuses[newValue] }));
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleViewInvoice = (paymentId: string) => {
    const payment = payments.find(p => p.id === paymentId);
    if (payment) {
      setSelectedPayment(payment);
      setInvoiceDialogOpen(true);
    }
  };

  const handleDownloadInvoice = (paymentId: string) => {
    // TODO: Implement download invoice
    console.log('Download invoice for payment:', paymentId);
  };

  const generateInvoiceData = (payment: Payment) => {
    return {
      invoiceNumber: `INV-${payment.id}`,
      orderId: payment.order,
      customerName: payment.payer_name || 'نامشخص',
      customerPhone: '09123456789', // This should come from order data
      customerEmail: payment.payer_username || 'نامشخص',
      orderDate: new Date(payment.created_at).toLocaleDateString('fa-IR'),
      paymentDate: payment.paid_at ? new Date(payment.paid_at).toLocaleDateString('fa-IR') : 'نامشخص',
      items: [
        {
          name: payment.order_title || 'سفارش چاپ',
          quantity: 1,
          unitPrice: payment.amount,
          totalPrice: payment.amount,
        },
      ],
      subtotal: payment.amount,
      tax: 0,
      total: payment.amount,
      paymentMethod: payment.method_display,
      paymentStatus: payment.status_display,
      notes: payment.description,
    };
  };

  const getStatusStats = () => {
    const stats = {
      total: payments.length,
      success: payments.filter(p => p.status === 'success').length,
      pending: payments.filter(p => p.status === 'pending').length,
      failed: payments.filter(p => p.status === 'failed').length,
      cancelled: payments.filter(p => p.status === 'cancelled').length,
      refunded: payments.filter(p => p.status === 'refunded').length,
    };
    return stats;
  };

  const stats = getStatusStats();

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          تاریخچه پرداخت‌ها
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => refetch()}
        >
          بروزرسانی
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary">
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                کل پرداخت‌ها
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {stats.success}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                موفق
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {stats.pending}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                در انتظار
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="error.main">
                {stats.failed}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ناموفق
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {stats.refunded}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                برگشت شده
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="جستجو"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  label="وضعیت"
                >
                  <MenuItem value="">همه</MenuItem>
                  <MenuItem value="success">موفق</MenuItem>
                  <MenuItem value="pending">در انتظار</MenuItem>
                  <MenuItem value="failed">ناموفق</MenuItem>
                  <MenuItem value="cancelled">لغو شده</MenuItem>
                  <MenuItem value="refunded">برگشت شده</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>روش پرداخت</InputLabel>
                <Select
                  value={filters.method}
                  onChange={(e) => handleFilterChange('method', e.target.value)}
                  label="روش پرداخت"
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
              <FormControl fullWidth>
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
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => refetch()}
                >
                  اعمال فیلتر
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => setFilters({
                    status: '',
                    method: '',
                    gateway: '',
                    start_date: '',
                    end_date: '',
                    search: '',
                  })}
                >
                  پاک کردن
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="همه" />
            <Tab label="موفق" />
            <Tab label="در انتظار" />
            <Tab label="ناموفق" />
            <Tab label="لغو شده" />
            <Tab label="برگشت شده" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">خطا در بارگذاری پرداخت‌ها</Alert>
          ) : (
            <PaymentHistory
              payments={payments}
              onViewInvoice={handleViewInvoice}
              onDownloadInvoice={handleDownloadInvoice}
            />
          )}
        </TabPanel>

        {[1, 2, 3, 4, 5].map((index) => (
          <TabPanel key={index} value={tabValue} index={index}>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : error ? (
                <Alert severity="error">خطا در بارگذاری پرداخت‌ها</Alert>
            ) : (
              <PaymentHistory
                payments={payments}
                onViewInvoice={handleViewInvoice}
                onDownloadInvoice={handleDownloadInvoice}
              />
            )}
          </TabPanel>
        ))}
      </Card>

      {/* Invoice Dialog */}
      {selectedPayment && (
        <InvoiceGenerator
          data={generateInvoiceData(selectedPayment)}
          onDownload={(pdfBlob) => {
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice-${selectedPayment.id}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          onPrint={() => {
            setInvoiceDialogOpen(false);
          }}
          onShare={() => {
            setInvoiceDialogOpen(false);
          }}
        />
      )}
    </Box>
  );
};

export default PaymentHistoryPage;
