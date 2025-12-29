import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Grid,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Visibility as ViewIcon,
  Receipt as ReceiptIcon,
  CreditCard as CreditCardIcon,
  AttachMoney as CashIcon,
  AccountBalance as BankIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import { Payment } from '../../services/api/payments';

interface PaymentHistoryProps {
  payments: (Payment | { payer?: string; [key: string]: any })[];
  onViewInvoice?: (paymentId: string) => void;
  onDownloadInvoice?: (paymentId: string) => void;
  isLoading?: boolean;
}

const getPaymentMethodIcon = (method: string) => {
  switch (method) {
    case 'online':
      return <CreditCardIcon />;
    case 'cash':
      return <CashIcon />;
    case 'bank_transfer':
      return <BankIcon />;
    case 'check':
      return <CheckIcon />;
    default:
      return <ReceiptIcon />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'success':
      return 'success';
    case 'pending':
      return 'warning';
    case 'failed':
      return 'error';
    case 'cancelled':
      return 'default';
    case 'refunded':
      return 'info';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'success':
      return 'موفق';
    case 'pending':
      return 'در انتظار';
    case 'failed':
      return 'ناموفق';
    case 'cancelled':
      return 'لغو شده';
    case 'refunded':
      return 'برگشت شده';
    default:
      return status;
  }
};

export const PaymentHistory: React.FC<PaymentHistoryProps> = ({
  payments,
  onViewInvoice,
  onDownloadInvoice,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography>در حال بارگذاری...</Typography>
      </Box>
    );
  }

  if (payments.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">
          هیچ پرداختی یافت نشد
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        تاریخچه پرداخت‌ها
      </Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {payments.map((payment) => (
          <Card key={payment.id} variant="outlined">
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getPaymentMethodIcon(payment.method)}
                    <Box>
                      <Typography variant="subtitle2">
                        {payment.method_display}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {payment.gateway_display || 'بدون درگاه'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <Typography variant="h6" color="primary">
                    {payment.amount.toLocaleString()} تومان
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <Chip
                    label={getStatusLabel(payment.status)}
                    color={getStatusColor(payment.status) as any}
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <Typography variant="body2" color="text.secondary">
                    {payment.paid_at 
                      ? new Date(payment.paid_at).toLocaleDateString('fa-IR')
                      : 'پرداخت نشده'
                    }
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                    {payment.status === 'success' && (
                      <>
                        <Tooltip title="مشاهده فاکتور">
                          <IconButton
                            size="small"
                            onClick={() => onViewInvoice?.(payment.id)}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="دانلود فاکتور">
                          <IconButton
                            size="small"
                            onClick={() => onDownloadInvoice?.(payment.id)}
                          >
                            <DownloadIcon />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Box>
                </Grid>
              </Grid>

              {payment.description && (
                <>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {payment.description}
                  </Typography>
                </>
              )}

              {payment.ref_id && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    کد پیگیری: {payment.ref_id}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};