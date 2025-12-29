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
  InputAdornment,
  Grid,
} from '@mui/material';
import {
  Phone as PhoneIcon,
  CheckCircle as CheckCircleIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { authApi } from '../../services/api/auth';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const schema = yup.object({
  phone: yup
    .string()
    .required('شماره تلفن الزامی است')
    .matches(/^09\d{9}$/, 'شماره تلفن باید ۱۱ رقم و با 09 شروع شود'),
  code: yup.string().when('isCodeSent', {
    is: true,
    then: (schema) => schema.required('کد تایید الزامی است').length(6, 'کد تایید باید 6 رقم باشد'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

type FormData = yup.InferType<typeof schema>;

interface MobileLoginFormProps {
  onSuccess?: () => void;
}

export const MobileLoginForm: React.FC<MobileLoginFormProps> = ({ onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
      onSuccess?.();
    }
  }, [isAuthenticated, navigate, onSuccess]);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    setError: setFormError,
  } = useForm<FormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      phone: '',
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

  // Format phone number with mask (09XX XXX XXXX)
  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 2)} ${numbers.slice(2)}`;
    if (numbers.length <= 8) return `${numbers.slice(0, 2)} ${numbers.slice(2, 6)} ${numbers.slice(6)}`;
    return `${numbers.slice(0, 2)} ${numbers.slice(2, 6)} ${numbers.slice(6, 8)} ${numbers.slice(8, 11)}`;
  };

  const handleSendCode = async (phone: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Send OTP to phone
      await authApi.sendPhoneVerification(phone);
      setIsCodeSent(true);
      setCountdown(60); // 60 seconds countdown
    } catch (error: any) {
      const errorMessage = error?.response?.data?.detail || error?.message || 'خطا در ارسال کد تایید';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Verify OTP
      const phoneNumbers = data.phone.replace(/\s/g, '');
      const response = await authApi.verifyPhone(phoneNumbers, data.code);
      
      // Check if verifyPhone returns login tokens (this depends on backend implementation)
      if (response.data && response.data.access) {
        // Backend already logged us in
        window.location.reload();
      } else {
        setError('لطفاً با شماره کاربری و رمز عبور وارد شوید');
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.detail || error?.message || 'کد تایید اشتباه است';
      setError(errorMessage);
      setFormError('code', { type: 'manual', message: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0 || !watchedPhone) return;
    await handleSendCode(watchedPhone.replace(/\s/g, ''));
  };

  return (
    <Card sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <PhoneIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom>
            ورود با شماره موبایل
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isCodeSent
              ? 'کد تایید برای شما پیامک شد؛ اگر نرسید، ۶۰ ثانیه دیگر دوباره بفرست.'
              : 'شماره موبایل خود را وارد کنید تا کد تایید برای شما ارسال شود'}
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
                    label="شماره موبایل"
                    fullWidth
                    type="tel"
                    inputMode="numeric"
                    error={!!errors.phone}
                    helperText={errors.phone?.message || 'مثال: 09123456789'}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIcon />
                        </InputAdornment>
                      ),
                    }}
                    onChange={(e) => {
                      const formatted = formatPhoneNumber(e.target.value);
                      field.onChange(formatted);
                    }}
                    value={formatPhoneNumber(field.value || '')}
                    disabled={isCodeSent}
                    sx={{
                      '& input': {
                        fontFamily: 'monospace',
                        fontSize: '1.1rem',
                      },
                    }}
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
                  disabled={isLoading || !watchedPhone || watchedPhone.replace(/\s/g, '').length !== 11}
                  startIcon={isLoading && <CircularProgress size={20} color="inherit" />}
                  onClick={() => handleSendCode(watchedPhone.replace(/\s/g, ''))}
                  sx={{ py: 1.5 }}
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
                        type="tel"
                        inputMode="numeric"
                        error={!!errors.code}
                        helperText={errors.code?.message}
                        inputProps={{ 
                          maxLength: 6,
                          pattern: '[0-9]{6}',
                        }}
                        sx={{
                          '& input': {
                            textAlign: 'center',
                            fontFamily: 'monospace',
                            fontSize: '1.5rem',
                            letterSpacing: '0.5rem',
                          },
                        }}
                        autoFocus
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
                    startIcon={isLoading && <CircularProgress size={20} color="inherit" />}
                    sx={{ py: 1.5 }}
                  >
                    {isLoading ? 'در حال ورود...' : 'ورود'}
                  </Button>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Button
                      variant="text"
                      onClick={handleResendCode}
                      disabled={countdown > 0 || isLoading}
                      startIcon={<RefreshIcon />}
                    >
                      {countdown > 0 
                        ? `ارسال مجدد (${countdown} ثانیه)` 
                        : 'ارسال مجدد کد'}
                    </Button>
                  </Box>
                </Grid>
              </>
            )}
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
};

