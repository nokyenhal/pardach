import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../../services/api/auth';
import { User, Role } from '../../../shared/types/auth.types';

interface EditUserDialogProps {
  open: boolean;
  onClose: () => void;
  user: User;
  roles: Role[];
}

interface EditUserFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role?: string;
  is_active: boolean;
}

interface ChangePasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const userSchema = yup.object({
  username: yup
    .string()
    .required('نام کاربری الزامی است')
    .min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد'),
  email: yup
    .string()
    .email('ایمیل معتبر نیست')
    .required('ایمیل الزامی است'),
  first_name: yup
    .string()
    .required('نام الزامی است'),
  last_name: yup
    .string()
    .required('نام خانوادگی الزامی است'),
  phone: yup
    .string()
    .matches(/^09\d{9}$/, 'شماره تلفن معتبر نیست'),
  role: yup.string(),
  is_active: yup.boolean(),
});

const passwordSchema = yup.object({
  currentPassword: yup
    .string()
    .required('رمز عبور فعلی الزامی است'),
  newPassword: yup
    .string()
    .required('رمز عبور جدید الزامی است')
    .min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'رمز عبور و تأیید آن باید یکسان باشند')
    .required('تأیید رمز عبور الزامی است'),
});

export const EditUserDialog = ({ open, onClose, user, roles }: EditUserDialogProps) => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const queryClient = useQueryClient();

  const {
    register: registerUser,
    control: controlUser,
    handleSubmit: handleSubmitUser,
    formState: { errors: userErrors },
    reset: resetUser,
    setValue: setUserValue,
  } = useForm<EditUserFormData>({
    resolver: yupResolver(userSchema) as any,
    defaultValues: {
      role: '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<ChangePasswordFormData>({
    resolver: yupResolver(passwordSchema) as any,
  });

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setUserValue('username', user.username);
      setUserValue('email', user.email);
      setUserValue('first_name', user.first_name);
      setUserValue('last_name', user.last_name);
      setUserValue('phone', user.phone || '');
      setUserValue('role', typeof user.role === 'string' ? user.role : (user.role as any)?.name || '');
      setUserValue('is_active', user.is_active);
    }
  }, [user, setUserValue]);

  const updateUserMutation = useMutation({
    mutationFn: (data: EditUserFormData) => authApi.updateUser(user.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setSuccess('اطلاعات کاربر با موفقیت به‌روزرسانی شد');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در به‌روزرسانی کاربر');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordFormData) => {
      const { confirmPassword, ...passwordData } = data;
      return authApi.changePassword({
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });
    },
    onSuccess: () => {
      setSuccess('رمز عبور با موفقیت تغییر کرد');
      resetPassword();
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در تغییر رمز عبور');
    },
  });

  const onSubmitUser = (data: EditUserFormData) => {
    setError(null);
    updateUserMutation.mutate(data);
  };

  const onSubmitPassword = (data: ChangePasswordFormData) => {
    setError(null);
    changePasswordMutation.mutate(data);
  };

  const handleClose = () => {
    resetUser();
    resetPassword();
    setError(null);
    setSuccess(null);
    setActiveTab(0);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>ویرایش کاربر: {user.first_name} {user.last_name}</DialogTitle>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
          <Tab label="اطلاعات کاربر" />
          <Tab label="تغییر رمز عبور" />
        </Tabs>
      </Box>

      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {activeTab === 0 && (
          <form onSubmit={handleSubmitUser(onSubmitUser as any)}>
            <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 2 }}>
              <TextField
                {...registerUser('username')}
                fullWidth
                label="نام کاربری"
                error={!!userErrors.username}
                helperText={userErrors.username?.message}
              />

              <TextField
                {...registerUser('email')}
                fullWidth
                label="ایمیل"
                type="email"
                error={!!userErrors.email}
                helperText={userErrors.email?.message}
              />

              <Box display="flex" gap={2}>
                <TextField
                  {...registerUser('first_name')}
                  fullWidth
                  label="نام"
                  error={!!userErrors.first_name}
                  helperText={userErrors.first_name?.message}
                />
                <TextField
                  {...registerUser('last_name')}
                  fullWidth
                  label="نام خانوادگی"
                  error={!!userErrors.last_name}
                  helperText={userErrors.last_name?.message}
                />
              </Box>

              <TextField
                {...registerUser('phone')}
                fullWidth
                label="شماره تلفن"
                error={!!userErrors.phone}
                helperText={userErrors.phone?.message}
              />

              <FormControl fullWidth>
                <InputLabel>نقش</InputLabel>
                <Controller
                  name="role"
                  control={controlUser}
                  defaultValue=""
                  render={({ field }) => (
                    <Select
                      {...field}
                      label="نقش"
                      value={field.value || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      {roles.map((role) => (
                        <MenuItem key={role.id} value={role.name}>
                          {role.display_name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    {...registerUser('is_active')}
                  />
                }
                label="کاربر فعال"
              />
            </Box>
          </form>
        )}

        {activeTab === 1 && (
          <form onSubmit={handleSubmitPassword(onSubmitPassword as any)}>
            <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 2 }}>
              <TextField
                {...registerPassword('currentPassword')}
                fullWidth
                label="رمز عبور فعلی"
                type="password"
                error={!!passwordErrors.currentPassword}
                helperText={passwordErrors.currentPassword?.message}
              />

              <TextField
                {...registerPassword('newPassword')}
                fullWidth
                label="رمز عبور جدید"
                type="password"
                error={!!passwordErrors.newPassword}
                helperText={passwordErrors.newPassword?.message}
              />

              <TextField
                {...registerPassword('confirmPassword')}
                fullWidth
                label="تأیید رمز عبور جدید"
                type="password"
                error={!!passwordErrors.confirmPassword}
                helperText={passwordErrors.confirmPassword?.message}
              />
            </Box>
          </form>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          انصراف
        </Button>
        {activeTab === 0 ? (
          <Button
            onClick={(e: any) => {
              e.preventDefault();
              handleSubmitUser(onSubmitUser as any)(e);
            }}
            variant="contained"
            disabled={updateUserMutation.isPending}
            startIcon={updateUserMutation.isPending && <CircularProgress size={20} />}
          >
            {updateUserMutation.isPending ? 'در حال به‌روزرسانی...' : 'به‌روزرسانی'}
          </Button>
        ) : (
          <Button
            onClick={(e: any) => {
              e.preventDefault();
              handleSubmitPassword(onSubmitPassword as any)(e);
            }}
            variant="contained"
            disabled={changePasswordMutation.isPending}
            startIcon={changePasswordMutation.isPending && <CircularProgress size={20} />}
          >
            {changePasswordMutation.isPending ? 'در حال تغییر...' : 'تغییر رمز عبور'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
