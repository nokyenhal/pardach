import { useState } from 'react';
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
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../../services/api/auth';
import { Role } from '../../../shared/types/auth.types';

interface CreateUserDialogProps {
  open: boolean;
  onClose: () => void;
  roles: Role[];
}

interface CreateUserFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  role?: string;
  is_active: boolean;
}

const schema = yup.object({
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
  password: yup
    .string()
    .required('رمز عبور الزامی است')
    .min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'رمز عبور و تأیید آن باید یکسان باشند')
    .required('تأیید رمز عبور الزامی است'),
  role: yup.string(),
  is_active: yup.boolean(),
});

export const CreateUserDialog = ({ open, onClose, roles }: CreateUserDialogProps) => {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<CreateUserFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      role: '',
      is_active: true,
    },
  });

  const createUserMutation = useMutation({
    mutationFn: (data: CreateUserFormData) => {
      const { confirmPassword, ...userData } = data;
      return authApi.createUser(userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      reset();
      setError(null);
      onClose();
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در ایجاد کاربر');
    },
  });

  const onSubmit = (data: CreateUserFormData) => {
    setError(null);
    createUserMutation.mutate(data);
  };

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit(onSubmit as any)}>
        <DialogTitle>افزودن کاربر جدید</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
            <TextField
              {...register('username')}
              fullWidth
              label="نام کاربری"
              error={!!errors.username}
              helperText={errors.username?.message}
            />

            <TextField
              {...register('email')}
              fullWidth
              label="ایمیل"
              type="email"
              error={!!errors.email}
              helperText={errors.email?.message}
            />

            <Box display="flex" gap={2}>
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
              label="شماره تلفن"
              error={!!errors.phone}
              helperText={errors.phone?.message}
            />

            <Box display="flex" gap={2}>
              <TextField
                {...register('password')}
                fullWidth
                label="رمز عبور"
                type="password"
                error={!!errors.password}
                helperText={errors.password?.message}
              />
              <TextField
                {...register('confirmPassword')}
                fullWidth
                label="تأیید رمز عبور"
                type="password"
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
              />
            </Box>

            <FormControl fullWidth>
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
                  {...register('is_active')}
                  checked={watch('is_active')}
                />
              }
              label="کاربر فعال"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={createUserMutation.isPending}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={createUserMutation.isPending}
            startIcon={createUserMutation.isPending && <CircularProgress size={20} />}
          >
            {createUserMutation.isPending ? 'در حال ایجاد...' : 'ایجاد کاربر'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
