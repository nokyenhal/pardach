import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Box,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Payment as PaymentIcon,
  CreditCard as CreditCardIcon,
  AttachMoney as CashIcon,
} from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentsApi } from '../../services/api/payments';

interface PaymentButtonProps {
  orderId: string;
  totalAmount: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  onPaymentSuccess?: () => void;
}

export const PaymentButton: React.FC<PaymentButtonProps> = ({
  orderId,
  totalAmount,
  paymentStatus,
  onPaymentSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(totalAmount);
  const [method, setMethod] = useState<'online' | 'cash'>('online');
  const [description, setDescription] = useState('');
  const queryClient = useQueryClient();

  const initiatePaymentMutation = useMutation({
    mutationFn: paymentsApi.initiatePayment,
    onSuccess: (response) => {
      // هدایت به درگاه پرداخت
      if (response.data?.payment_url) {
        window.location.href = response.data.payment_url;
      }
    },
    onError: (error) => {
      console.error('Payment initiation error:', error);
    },
  });

  const createCashPaymentMutation = useMutation({
    mutationFn: paymentsApi.createCashPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-payments', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setOpen(false);
      onPaymentSuccess?.();
    },
  });

  const handlePayment = () => {
    if (method === 'online') {
      initiatePaymentMutation.mutate({
        order: orderId,
        amount: amount,
        description: description || `پرداخت سفارش #${orderId}`,
      });
    } else {
      createCashPaymentMutation.mutate({
        order: orderId,
        amount: amount,
        description: description || `پرداخت نقدی سفارش #${orderId}`,
      });
    }
  };

  const getButtonText = () => {
    switch (paymentStatus) {
      case 'unpaid':
        return 'پرداخت سفارش';
      case 'partial':
        return 'تکمیل پرداخت';
      case 'paid':
        return 'پرداخت شده';
      default:
        return 'پرداخت';
    }
  };

  const getButtonColor = () => {
    switch (paymentStatus) {
      case 'unpaid':
        return 'error';
      case 'partial':
        return 'warning';
      case 'paid':
        return 'success';
      default:
        return 'primary';
    }
  };

  const isDisabled = paymentStatus === 'paid' || amount <= 0;

  return (
    <>
      <Button
        variant="contained"
        color={getButtonColor() as any}
        startIcon={paymentStatus === 'paid' ? <PaymentIcon /> : <CreditCardIcon />}
        onClick={() => setOpen(true)}
        disabled={isDisabled}
        sx={{ minWidth: 150 }}
      >
        {getButtonText()}
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {method === 'online' ? 'پرداخت آنلاین' : 'ثبت پرداخت نقدی'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>روش پرداخت</InputLabel>
              <Select
                value={method}
                onChange={(e) => setMethod(e.target.value as 'online' | 'cash')}
                label="روش پرداخت"
              >
                <MenuItem value="online">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CreditCardIcon fontSize="small" />
                    پرداخت آنلاین
                  </Box>
                </MenuItem>
                <MenuItem value="cash">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CashIcon fontSize="small" />
                    پرداخت نقدی
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="مبلغ پرداخت"
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              inputProps={{ min: 0, max: totalAmount }}
              helperText={`حداکثر مبلغ: ${totalAmount.toLocaleString()} تومان`}
            />

            <TextField
              fullWidth
              label="توضیحات (اختیاری)"
              multiline
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیحات مربوط به پرداخت..."
            />

            {method === 'online' && (
              <Alert severity="info">
                پس از تأیید، به درگاه پرداخت زرین‌پال هدایت خواهید شد.
              </Alert>
            )}

            {method === 'cash' && (
              <Alert severity="warning">
                این پرداخت به‌عنوان پرداخت نقدی ثبت خواهد شد و نیاز به تأیید دارد.
              </Alert>
            )}

            {(initiatePaymentMutation.isError || createCashPaymentMutation.isError) && (
              <Alert severity="error">
                خطا در پردازش درخواست پرداخت. لطفاً دوباره تلاش کنید.
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>
            انصراف
          </Button>
          <Button
            onClick={handlePayment}
            variant="contained"
            disabled={
              initiatePaymentMutation.isPending ||
              createCashPaymentMutation.isPending ||
              amount <= 0
            }
            startIcon={
              (initiatePaymentMutation.isPending || createCashPaymentMutation.isPending) ? (
                <CircularProgress size={20} />
              ) : (
                <PaymentIcon />
              )
            }
          >
            {method === 'online' ? 'ادامه به درگاه' : 'ثبت پرداخت نقدی'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
