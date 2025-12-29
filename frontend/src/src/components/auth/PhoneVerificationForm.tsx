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
  InputAdornment,
  Grid,
} from '@mui/material';
import {
  Phone as PhoneIcon,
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
  phone: yup.string().required('شماره تلفن الزامی است'),
  code: yup.string().length(6, 'کد تایید باید 6 رقم باشد').required('کد تایید الزامی است'),
});

type FormData = yup.InferType<typeof schema>;

interface PhoneVerificationFormProps {
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

export const PhoneVerificationForm: React.FC<PhoneVerificationFormProps> = ({
  onSuccess,
  onBackToLogin,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const { user, refreshUser } = useAuth();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      phone: user?.phone || '',
      code: '',
    },
  });

  const watchedPhone = watch('phone');

  // Countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendCode = async (phone: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.sendPhoneVerification(phone);
      setIsCodeSent(true);
      setCountdown(60); // 60 seconds countdown
    } catch (error: any) {
      setError(error.message || 'خطا در ارسال کد تایید');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.verifyPhone(data.phone, data.code);
      setIsSuccess(true);
      await refreshUser(); // Refresh user data
      onSuccess?.();
    } catch (error: any) {
      setError(error.message || 'کد تایید اشتباه است');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    await handleSendCode(watchedPhone);
  };

  if (isSuccess) {
    return (
      <Card sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom color="success.main">
            شماره تلفن تایید شد
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            شماره تلفن شما با موفقیت تایید شد.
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
    <Card sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <PhoneIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom>
            تایید شماره تلفن
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isCodeSent 
              ? 'کد تایید به شماره شما ارسال شد'
              : 'شماره تلفن خود را وارد کنید تا کد تایید برای شما ارسال شود'
            }
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit(handleVerifyCode)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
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
                    disabled={isCodeSent}
                  />
                )}
              />
            </Grid>

            {!isCodeSent && (
              <Grid item xs={12}>
                <Button
                  type="button"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={isLoading || !watchedPhone}
                  startIcon={isLoading && <CircularProgress size={20} />}
                  onClick={() => handleSendCode(watchedPhone)}
                >
                  {isLoading ? 'در حال ارسال...' : 'ارسال کد تایید'}
                </Button>
              </Grid>
            )}

            {isCodeSent && (
              <>
                <Grid item xs={12}>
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
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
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
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Button
                      variant="text"
                      onClick={handleResendCode}
                      disabled={countdown > 0}
                      startIcon={<RefreshIcon />}
                    >
                      {countdown > 0 ? `ارسال مجدد (${countdown})` : 'ارسال مجدد کد'}
                    </Button>
                  </Box>
                </Grid>
              </>
            )}
          </Grid>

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
