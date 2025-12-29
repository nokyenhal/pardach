import React, { useState, useEffect } from 'react';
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
  Grid,
  Paper,
  Stepper,
  Step,
  StepLabel,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Security as SecurityIcon,
  QrCode as QrCodeIcon,
  CheckCircle as CheckCircleIcon,
  Refresh as RefreshIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../services/api/auth';

const schema = yup.object({
  code: yup.string().length(6, 'کد تایید باید 6 رقم باشد').required('کد تایید الزامی است'),
});

type FormData = yup.InferType<typeof schema>;

interface TwoFactorAuthFormProps {
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

export const TwoFactorAuthForm: React.FC<TwoFactorAuthFormProps> = ({
  onSuccess,
  onBackToLogin,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string>('');
  const [secretKey, setSecretKey] = useState<string>('');
  const [activeStep, setActiveStep] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const { user } = useAuth();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      code: '',
    },
  });

  // Countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSetup2FA = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // This would be a real API call to setup 2FA
      const response = await fetch('/api/auth/setup-2fa/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qr_code);
        setSecretKey(data.secret_key);
        setActiveStep(1);
      } else {
        throw new Error('خطا در راه‌اندازی تایید هویت دو مرحله‌ای');
      }
    } catch (error: any) {
      setError(error.message || 'خطا در راه‌اندازی تایید هویت دو مرحله‌ای');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify2FA = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // This would be a real API call to verify 2FA
      const response = await fetch('/api/auth/verify-2fa/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ code: data.code }),
      });
      
      if (response.ok) {
        setIsSuccess(true);
        onSuccess?.();
      } else {
        throw new Error('کد تایید اشتباه است');
      }
    } catch (error: any) {
      setError(error.message || 'کد تایید اشتباه است');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // This would be a real API call to resend 2FA code
      await fetch('/api/auth/resend-2fa/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      
      setCountdown(60); // 60 seconds countdown
    } catch (error: any) {
      setError(error.message || 'خطا در ارسال مجدد کد');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    'راه‌اندازی تایید هویت دو مرحله‌ای',
    'تایید کد',
    'تکمیل',
  ];

  if (isSuccess) {
    return (
      <Card sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom color="success.main">
            تایید هویت دو مرحله‌ای فعال شد
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            اکنون حساب کاربری شما با امنیت بیشتری محافظت می‌شود.
          </Typography>
          <Button
            variant="contained"
            onClick={onSuccess}
            fullWidth
          >
            ادامه
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 500, mx: 'auto', mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <SecurityIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom>
            تایید هویت دو مرحله‌ای
          </Typography>
          <Typography variant="body2" color="text.secondary">
            برای امنیت بیشتر، تایید هویت دو مرحله‌ای را فعال کنید
          </Typography>
        </Box>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {activeStep === 0 && (
          <Box>
            <Typography variant="body1" sx={{ mb: 3 }}>
              تایید هویت دو مرحله‌ای امنیت حساب کاربری شما را افزایش می‌دهد. 
              برای فعال‌سازی، از اپلیکیشن احراز هویت (مانند Google Authenticator) استفاده کنید.
            </Typography>
            
            <Button
              variant="contained"
              fullWidth
              size="large"
              disabled={isLoading}
              startIcon={isLoading && <CircularProgress size={20} />}
              onClick={handleSetup2FA}
            >
              {isLoading ? 'در حال راه‌اندازی...' : 'راه‌اندازی تایید هویت دو مرحله‌ای'}
            </Button>
          </Box>
        )}

        {activeStep === 1 && (
          <Box>
            <Typography variant="body1" sx={{ mb: 3 }}>
              QR کد زیر را با اپلیکیشن احراز هویت خود اسکن کنید:
            </Typography>
            
            <Paper sx={{ p: 2, textAlign: 'center', mb: 3 }}>
              {qrCode ? (
                <Box>
                  <img src={qrCode} alt="QR Code" style={{ maxWidth: '200px' }} />
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    یا کد زیر را دستی وارد کنید:
                  </Typography>
                  <Typography variant="body2" fontFamily="monospace" sx={{ mt: 1 }}>
                    {secretKey}
                  </Typography>
                </Box>
              ) : (
                <CircularProgress />
              )}
            </Paper>

            <form onSubmit={handleSubmit(handleVerify2FA)}>
              <Controller
                name="code"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="کد تایید (6 رقم)"
                    fullWidth
                    error={!!errors.code}
                    helperText={errors.code?.message}
                    inputProps={{ maxLength: 6 }}
                    sx={{ mb: 2 }}
                  />
                )}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isLoading}
                startIcon={isLoading && <CircularProgress size={20} />}
              >
                {isLoading ? 'در حال تایید...' : 'تایید کد'}
              </Button>
            </form>
          </Box>
        )}

        <Divider sx={{ my: 3 }}>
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
      </CardContent>
    </Card>
  );
};
