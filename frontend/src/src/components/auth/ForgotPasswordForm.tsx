import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Link,
  Divider,
  InputAdornment,
} from '@mui/material';
import {
  Phone as PhoneIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { authApi } from '../../services/api/auth';

const schema = yup.object({
  phone: yup.string().required('شماره تلفن الزامی است'),
});

type FormData = yup.InferType<typeof schema>;

interface ForgotPasswordFormProps {
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onSuccess,
  onBackToLogin,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      phone: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.requestPasswordReset(data.phone);
      setIsSuccess(true);
      onSuccess?.();
    } catch (error: any) {
      setError(error.message || 'خطا در ارسال پیامک بازیابی');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <Card sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom color="success.main">
            پیامک ارسال شد
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            کد بازیابی رمز عبور به شماره تلفن شما ارسال شد. لطفاً پیامک خود را بررسی کنید.
          </Typography>
          <Button
            variant="contained"
            onClick={onBackToLogin}
            startIcon={<ArrowBackIcon />}
          >
            بازگشت به ورود
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <PhoneIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom>
            فراموشی رمز عبور
          </Typography>
          <Typography variant="body2" color="text.secondary">
            شماره تلفن خود را وارد کنید تا کد بازیابی برای شما ارسال شود
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ mb: 3 }}>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="شماره تلفن"
                  fullWidth
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={isLoading}
            startIcon={isLoading && <CircularProgress size={20} />}
            sx={{ mb: 2 }}
          >
            {isLoading ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
          </Button>

          <Divider sx={{ my: 2 }}>
            <Typography variant="body2" color="text.secondary">
              یا
            </Typography>
          </Divider>

          <Box sx={{ textAlign: 'center' }}>
            <Link
              component="button"
              variant="body2"
              onClick={onBackToLogin}
              sx={{ textDecoration: 'none' }}
            >
              بازگشت به ورود
            </Link>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
};
