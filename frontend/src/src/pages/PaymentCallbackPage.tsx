import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  Button,
  Chip,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paymentsApi } from '../services/api/payments';

const PaymentCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);

  const authority = searchParams.get('authority');
  const statusParam = searchParams.get('Status');

  const { data: verifyResult, isLoading, error } = useQuery({
    queryKey: ['payment-verify', authority],
    queryFn: () => paymentsApi.verifyPayment(authority!),
    enabled: !!authority && status === 'loading',
    retry: false,
  });

  useEffect(() => {
    if (authority) {
      if (verifyResult) {
        const vr = verifyResult.data;
        if (vr.success) {
          setStatus('success');
          setMessage(vr.message);
          setPaymentId(vr.payment_id || null);
          setRefId(vr.ref_id || null);
        } else {
          setStatus('error');
          setMessage(vr.message);
        }
      } else if (error) {
        setStatus('error');
        setMessage('خطا در تأیید پرداخت');
      }
    } else {
      setStatus('error');
      setMessage('کد مرجع پرداخت یافت نشد');
    }
  }, [authority, verifyResult, error]);

  const handleGoToOrders = () => {
    navigate('/orders');
  };

  const handleGoToOrder = () => {
    if (paymentId) {
      navigate(`/orders/${paymentId}`);
    } else {
      navigate('/orders');
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4, minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
        <Card sx={{ width: '100%', maxWidth: 500, mx: 'auto' }}>
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            {status === 'loading' && (
              <>
                <CircularProgress size={60} sx={{ mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  در حال تأیید پرداخت...
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  لطفاً صبر کنید
                </Typography>
              </>
            )}

            {status === 'success' && (
              <>
                <CheckCircleIcon
                  sx={{ fontSize: 60, color: 'success.main', mb: 2 }}
                />
                <Typography variant="h5" gutterBottom color="success.main">
                  پرداخت موفق
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {message}
                </Typography>
                
                {refId && (
                  <Box sx={{ mb: 2 }}>
                    <Chip
                      label={`شناسه پیگیری: ${refId}`}
                      color="success"
                      variant="outlined"
                    />
                  </Box>
                )}

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
                  <Button
                    variant="outlined"
                    onClick={handleGoToOrders}
                    startIcon={<PaymentIcon />}
                  >
                    مشاهده سفارش‌ها
                  </Button>
                  {paymentId && (
                    <Button
                      variant="contained"
                      onClick={handleGoToOrder}
                    >
                      مشاهده سفارش
                    </Button>
                  )}
                </Box>
              </>
            )}

            {status === 'error' && (
              <>
                <ErrorIcon
                  sx={{ fontSize: 60, color: 'error.main', mb: 2 }}
                />
                <Typography variant="h5" gutterBottom color="error.main">
                  پرداخت ناموفق
                </Typography>
                <Alert severity="error" sx={{ mb: 2 }}>
                  {message}
                </Alert>
                
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
                  <Button
                    variant="outlined"
                    onClick={handleGoToOrders}
                    startIcon={<PaymentIcon />}
                  >
                    بازگشت به سفارش‌ها
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => window.history.back()}
                  >
                    تلاش مجدد
                  </Button>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default PaymentCallbackPage;
