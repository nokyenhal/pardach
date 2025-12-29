import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../contexts/AuthContext';
import { AuthLayout } from '../../../app/layout/AuthLayout';

interface RegisterFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  role?: string;
  agreeToTerms: boolean;
}

const schema = yup.object({
  username: yup
    .string()
    .required('نام کاربری الزامی است')
    .min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد')
    .matches(/^[a-zA-Z0-9_]+$/, 'نام کاربری فقط می‌تواند شامل حروف، اعداد و خط تیره باشد'),
  email: yup
    .string()
    .email('ایمیل معتبر نیست')
    .required('ایمیل الزامی است'),
  first_name: yup
    .string()
    .required('نام الزامی است')
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد'),
  last_name: yup
    .string()
    .required('نام خانوادگی الزامی است')
    .min(2, 'نام خانوادگی باید حداقل ۲ کاراکتر باشد'),
  phone: yup
    .string()
    .matches(/^09\d{9}$/, 'شماره تلفن معتبر نیست (مثال: 09123456789)'),
  password: yup
    .string()
    .required('رمز عبور الزامی است')
    .min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'رمز عبور باید شامل حروف کوچک، بزرگ و عدد باشد'
    ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'رمز عبور و تأیید آن باید یکسان باشند')
    .required('تأیید رمز عبور الزامی است'),
  role: yup.string().required('انتخاب نقش الزامی است'),
  agreeToTerms: yup
    .boolean()
    .oneOf([true], 'باید با قوانین و مقررات موافقت کنید'),
});

const roleOptions = [
  { value: 'customer', label: 'مشتری' },
  { value: 'set_designer', label: 'ست‌بند' },
  { value: 'business_owner', label: 'مدیر کارگاه چاپ' },
];

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuth();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: '',
      agreeToTerms: false,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirmPassword, agreeToTerms, role, ...userData } = data;
      // Map confirmPassword to password_confirm as expected by backend
      const registrationData: any = {
        ...userData,
        password_confirm: confirmPassword,
      };
      // Only include role if it's not empty
      if (role && role.trim() !== '') {
        registrationData.role = role;
      }
      
      // Register user (this will handle token storage and login automatically)
      await registerUser(registrationData);
      
      // Navigate to dashboard after successful registration
      navigate('/dashboard');
    } catch (error) {
      // Error is handled by AuthContext
      console.error('Registration error:', error);
    }
  };

  return (
    <AuthLayout title="ثبت‌نام در سیستم">
      <Box component="form" onSubmit={handleSubmit(onSubmit as any)}>

        <TextField
          {...register('username')}
          fullWidth
          label="نام کاربری"
          error={!!errors.username}
          helperText={errors.username?.message}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PersonIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <TextField
          {...register('email')}
          fullWidth
          label="ایمیل"
          type="email"
          error={!!errors.email}
          helperText={errors.email?.message}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <EmailIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <Box display="flex" gap={2} sx={{ mb: 2 }}>
          <TextField
            {...register('first_name')}
            fullWidth
            label="نام"
            error={!!errors.first_name}
            helperText={errors.first_name?.message}
          />
          <TextField
            {...register('last_name')}
            fullWidth
            label="نام خانوادگی"
            error={!!errors.last_name}
            helperText={errors.last_name?.message}
          />
        </Box>

        <TextField
          {...register('phone')}
          fullWidth
          label="شماره تلفن (اختیاری)"
          error={!!errors.phone}
          helperText={errors.phone?.message}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PhoneIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth sx={{ mb: 2 }} error={!!errors.role}>
          <InputLabel>نقش</InputLabel>
          <Controller
            name="role"
            control={control}
            defaultValue=""
            render={({ field }) => (
              <Select 
                {...field} 
                label="نقش" 
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value)}
              >
                {roleOptions.map((role) => (
                  <MenuItem key={role.value} value={role.value}>
                    {role.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
          {errors.role && (
            <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
              {errors.role.message}
            </Typography>
          )}
        </FormControl>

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
          sx={{ mb: 2 }}
        />

        <TextField
          {...register('confirmPassword')}
          fullWidth
          label="تأیید رمز عبور"
          type={showConfirmPassword ? 'text' : 'password'}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword?.message}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockIcon />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  edge="end"
                >
                  {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <FormControlLabel
          control={
            <Checkbox
              {...register('agreeToTerms')}
              color="primary"
            />
          }
          label={
            <Typography variant="body2">
              با{' '}
              <Link href="#" color="primary">
                قوانین و مقررات
              </Link>{' '}
              و{' '}
              <Link href="#" color="primary">
                حریم خصوصی
              </Link>{' '}
              موافقم
            </Typography>
          }
          sx={{ mb: 2 }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isLoading}
          sx={{ mb: 2 }}
        >
          {isLoading ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
        </Button>

        <Typography variant="body2" color="text.secondary" align="center">
          قبلاً حساب کاربری دارید؟{' '}
          <Link component={RouterLink} to="/auth/login" color="primary">
            وارد شوید
          </Link>
        </Typography>
      </Box>
    </AuthLayout>
  );
};

export default RegisterPage;
