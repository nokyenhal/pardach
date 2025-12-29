import React, { useState } from 'react';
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
  Grid,
  Typography,
  Alert,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Customer } from '../../../shared/types/workshop.types';
import { useWorkshops } from '../hooks/useWorkshop';

interface CustomerFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    workshop: string;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    notes?: string;
  }) => void;
  initialData?: Partial<Customer>;
  isLoading?: boolean;
}

const schema = yup.object({
  workshop: yup.string().required('انتخاب کارگاه الزامی است'),
  name: yup.string().required('نام مشتری الزامی است'),
  phone: yup.string().optional(),
  email: yup.string().email('ایمیل نامعتبر است').optional(),
  address: yup.string().optional(),
  notes: yup.string().optional(),
});

export const CustomerForm: React.FC<CustomerFormProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}) => {
  const { data: workshopsData } = useWorkshops();
  const workshops = (workshopsData?.data || []) as any[];
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      workshop: typeof initialData?.workshop === 'string' ? initialData.workshop : (initialData?.workshop?.id || ''),
      name: initialData?.name || '',
      phone: initialData?.phone || '',
      email: initialData?.email || '',
      address: initialData?.address || '',
      notes: initialData?.notes || '',
    },
  });

  const handleFormSubmit = (data: any) => {
    try {
      setError(null);
      onSubmit(data);
      reset();
    } catch (err) {
      setError('خطا در ارسال فرم');
    }
  };

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {initialData ? 'ویرایش مشتری' : 'ایجاد مشتری جدید'}
      </DialogTitle>
      
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="workshop"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.workshop}>
                    <InputLabel>کارگاه</InputLabel>
                    <Select {...field} label="کارگاه">
                      {workshops.map((workshop) => (
                        <MenuItem key={workshop.id} value={workshop.id}>
                          {workshop.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.workshop && (
                <Typography color="error" variant="caption">
                  {errors.workshop.message}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="نام مشتری"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="شماره تلفن"
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="ایمیل"
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={2}
                    label="آدرس"
                    error={!!errors.address}
                    helperText={errors.address?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={3}
                    label="یادداشت‌ها"
                    error={!!errors.notes}
                    helperText={errors.notes?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading}
          >
            {isLoading ? 'در حال ذخیره...' : 'ذخیره'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
