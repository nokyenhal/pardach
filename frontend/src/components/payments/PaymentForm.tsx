import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Alert,
  Divider,
  Chip,
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  AttachMoney as CashIcon,
  AccountBalance as BankIcon,
  Receipt as CheckIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

interface PaymentFormProps {
  orderId: string;
  totalAmount: number;
  paidAmount: number;
  onSubmit: (data: PaymentFormData) => void;
  isLoading?: boolean;
}

interface PaymentFormData {
  method: 'online' | 'cash' | 'bank_transfer' | 'check';
  amount: number;
  description?: string;
  gateway?: 'zarinpal' | 'nextpay' | 'idpay';
}

const schema = yup.object({
  method: yup.string().required('روش پرداخت الزامی است'),
  amount: yup.number().min(1).required('مبلغ الزامی است'),
  description: yup.string().optional(),
  gateway: yup.string().when('method', {
    is: 'online',
    then: (schema) => schema.required('درگاه پرداخت الزامی است'),
    otherwise: (schema) => schema.optional(),
  }),
});

const PAYMENT_METHODS = [
  {
    value: 'online',
    label: 'پرداخت آنلاین',
    icon: <CreditCardIcon />,
    description: 'پرداخت از طریق درگاه‌های آنلاین',
  },
  {
    value: 'cash',
    label: 'پرداخت نقدی',
    icon: <CashIcon />,
    description: 'پرداخت در محل تحویل',
  },
  {
    value: 'bank_transfer',
    label: 'حواله بانکی',
    icon: <BankIcon />,
    description: 'انتقال وجه به حساب بانکی',
  },
  {
    value: 'check',
    label: 'چک',
    icon: <CheckIcon />,
    description: 'پرداخت با چک',
  },
];

const PAYMENT_GATEWAYS = [
  { value: 'zarinpal', label: 'زرین‌پال' },
  { value: 'nextpay', label: 'نکست‌پی' },
  { value: 'idpay', label: 'آیدی‌پی' },
];

export const PaymentForm: React.FC<PaymentFormProps> = ({
  orderId,
  totalAmount,
  paidAmount,
  onSubmit,
  isLoading = false,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('online');
  const remainingAmount = totalAmount - paidAmount;

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      method: 'online',
      amount: remainingAmount,
      description: `پرداخت سفارش #${orderId}`,
      gateway: 'zarinpal',
    },
  });

  const watchedMethod = watch('method');

  const handleFormSubmit = (data: PaymentFormData) => {
    onSubmit(data);
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          اطلاعات پرداخت
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                مبلغ کل سفارش
              </Typography>
              <Typography variant="h5" color="primary">
                {totalAmount.toLocaleString()} تومان
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                مبلغ پرداخت شده
              </Typography>
              <Typography variant="h5" color="success.main">
                {paidAmount.toLocaleString()} تومان
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                مبلغ باقی‌مانده
              </Typography>
              <Typography variant="h5" color="warning.main">
                {remainingAmount.toLocaleString()} تومان
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                انتخاب روش پرداخت
              </Typography>
              <Grid container spacing={2}>
                {PAYMENT_METHODS.map((method) => (
                  <Grid item xs={12} sm={6} md={3} key={method.value}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        border: selectedMethod === method.value ? 2 : 1,
                        borderColor: selectedMethod === method.value ? 'primary.main' : 'divider',
                        '&:hover': {
                          borderColor: 'primary.main',
                        },
                      }}
                      onClick={() => setSelectedMethod(method.value)}
                    >
                      <CardContent sx={{ textAlign: 'center', p: 2 }}>
                        <Box sx={{ color: 'primary.main', mb: 1 }}>
                          {method.icon}
                        </Box>
                        <Typography variant="subtitle2" gutterBottom>
                          {method.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {method.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="method"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.method}>
                    <InputLabel>روش پرداخت</InputLabel>
                    <Select {...field} label="روش پرداخت">
                      {PAYMENT_METHODS.map((method) => (
                        <MenuItem key={method.value} value={method.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {method.icon}
                            {method.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.method && (
                <Typography color="error" variant="caption">
                  {errors.method.message}
                </Typography>
              )}
            </Grid>

            {watchedMethod === 'online' && (
              <Grid item xs={12}>
                <Controller
                  name="gateway"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.gateway}>
                      <InputLabel>درگاه پرداخت</InputLabel>
                      <Select {...field} label="درگاه پرداخت">
                        {PAYMENT_GATEWAYS.map((gateway) => (
                          <MenuItem key={gateway.value} value={gateway.value}>
                            {gateway.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
                {errors.gateway && (
                  <Typography color="error" variant="caption">
                    {errors.gateway.message}
                  </Typography>
                )}
              </Grid>
            )}

            <Grid item xs={12}>
              <Controller
                name="amount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="مبلغ پرداخت"
                    type="number"
                    error={!!errors.amount}
                    helperText={errors.amount?.message || `حداکثر: ${remainingAmount.toLocaleString()} تومان`}
                    inputProps={{ min: 1, max: remainingAmount }}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="توضیحات (اختیاری)"
                    multiline
                    rows={3}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
            </Grid>

            {watchedMethod === 'online' && (
              <Grid item xs={12}>
                <Alert severity="info">
                  پس از تأیید، به درگاه پرداخت هدایت خواهید شد.
                </Alert>
              </Grid>
            )}

            {watchedMethod === 'cash' && (
              <Grid item xs={12}>
                <Alert severity="warning">
                  این پرداخت به‌عنوان پرداخت نقدی ثبت خواهد شد.
                </Alert>
              </Grid>
            )}

            {watchedMethod === 'bank_transfer' && (
              <Grid item xs={12}>
                <Alert severity="info">
                  اطلاعات حساب بانکی برای انتقال وجه ارسال خواهد شد.
                </Alert>
              </Grid>
            )}

            {watchedMethod === 'check' && (
              <Grid item xs={12}>
                <Alert severity="info">
                  چک باید به نام شرکت صادر شده باشد.
                </Alert>
              </Grid>
            )}

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isLoading}
                  sx={{ minWidth: 150 }}
                >
                  {isLoading ? 'در حال پردازش...' : 'ادامه پرداخت'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
};
