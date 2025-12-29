import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Link,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../../services/api/auth';
import { useAuth } from '../hooks/useAuth';
import { AuthLayout } from '../../../app/layout/AuthLayout';

interface LoginFormData {
  username: string;
  password: string;
}

const schema = yup.object({
  username: yup
    .string()
    .required('نام کاربری الزامی است'),
  password: yup
    .string()
    .min(6, 'رمز عبور باید حداقل ۶ کاراکتر باشد')
    .required('رمز عبور الزامی است'),
});

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema) as any,
    mode: 'onChange', // اعتبارسنجی در هنگام تغییر
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => authApi.login(data),
    onSuccess: (response) => {
      const { access, refresh, user } = response.data;
      
      // Store tokens
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      
      // Update auth store
      login(user as any);
      
      // Navigate to dashboard
      navigate('/dashboard');
    },
    onError: (error: any) => {
      console.error('Login error:', error);
      // لاگ جزئیات خطا برای دیباگ
      if (process.env.NODE_ENV === 'development') {
        console.error('Login error details:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
          request: error.config?.data,
        });
      }
    },
  });

  const onSubmit = (data: LoginFormData) => {
    // Trim whitespace from username only, not password (password might contain intentional spaces)
    const trimmedData: LoginFormData = {
      username: data.username.trim(),
      password: data.password, // Don't trim password
    };
    
    // Validate that fields are not empty after trimming
    if (!trimmedData.username) {
      console.error('Username is empty after trim');
      return;
    }
    
    if (!trimmedData.password) {
      console.error('Password is empty');
      return;
    }
    
    // Log in development to debug
    if (process.env.NODE_ENV === 'development') {
      console.log('Login attempt:', { 
        username: trimmedData.username, 
        passwordLength: trimmedData.password.length,
        hasPassword: !!trimmedData.password
      });
    }
    
    loginMutation.mutate(trimmedData);
  };

  const getErrorMessage = () => {
    if (!loginMutation.error) return null;
    
    const error = loginMutation.error as any;
    const errorData = error.response?.data;
    
    if (!errorData) {
      return 'خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید';
    }
    
    // اگر پیام مشخصی وجود دارد
    if (errorData.message) {
      return errorData.message;
    }
    
    // اگر errors وجود دارد، پیام مناسب را انتخاب کن
    if (errorData.errors) {
      const errors = errorData.errors;
      
      if (errors.username) {
        const usernameError = Array.isArray(errors.username) ? errors.username[0] : errors.username;
        if (typeof usernameError === 'string' && usernameError.includes('یافت نشد')) {
          return 'کاربری با این نام کاربری یافت نشد';
        }
        return usernameError;
      }
      
      if (errors.password) {
        const passwordError = Array.isArray(errors.password) ? errors.password[0] : errors.password;
        return passwordError;
      }
      
      if (errors.account) {
        const accountError = Array.isArray(errors.account) ? errors.account[0] : errors.account;
        return accountError;
      }
      
      if (errors.non_field_errors) {
        const nonFieldError = Array.isArray(errors.non_field_errors) ? errors.non_field_errors[0] : errors.non_field_errors;
        return nonFieldError;
      }
    }
    
    // پیام پیش‌فرض بر اساس error_type
    const errorType = errorData.error_type;
    switch (errorType) {
      case 'username_not_found':
        return 'کاربری با این نام کاربری یافت نشد';
      case 'invalid_password':
        return 'رمز عبور اشتباه است';
      case 'account_inactive':
        return 'حساب کاربری شما غیرفعال است. لطفاً با مدیر سیستم تماس بگیرید';
      case 'server_error':
        return 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید';
      default:
        return 'خطا در ورود به سیستم';
    }
  };

  return (
    <AuthLayout title="ورود به سیستم">
      <Box 
        component="form" 
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!loginMutation.isPending) {
            handleSubmit(onSubmit as any)(e);
          }
        }} 
        sx={{ mt: 2 }}
      >
        {loginMutation.error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {getErrorMessage()}
          </Alert>
        )}

        <TextField
          {...register('username')}
          fullWidth
          label="نام کاربری"
          error={!!errors.username}
          helperText={errors.username?.message}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <EmailIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <TextField
          {...register('password')}
          fullWidth
          label="رمز عبور"
          type={showPassword ? 'text' : 'password'}
          error={!!errors.password}
          helperText={errors.password?.message}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockIcon />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 3 }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={loginMutation.isPending}
          sx={{ mb: 2 }}
        >
          {loginMutation.isPending ? 'در حال ورود...' : 'ورود'}
        </Button>

        <Typography variant="body2" color="text.secondary" align="center">
          حساب کاربری ندارید؟{' '}
          <Link component={RouterLink} to="/auth/register" color="primary">
            ثبت‌نام کنید
          </Link>
        </Typography>
      </Box>
    </AuthLayout>
  );
};

export default LoginPage;