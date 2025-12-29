import React, { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useCreateSize, useUpdateSize } from '../hooks/useSizes';

interface SizeFormProps {
  open: boolean;
  onClose: () => void;
  size?: {
    id: string;
    name: string;
    width: number;
    height: number;
    unit: 'mm' | 'cm' | 'inch';
    category: string;
    description: string;
    isActive: boolean;
  } | null;
}

const schema = yup.object({
  name: yup.string().required('نام اندازه الزامی است'),
  width: yup.number().min(0, 'عرض نمی‌تواند منفی باشد').required('عرض الزامی است'),
  height: yup.number().min(0, 'ارتفاع نمی‌تواند منفی باشد').required('ارتفاع الزامی است'),
  unit: yup.string().oneOf(['mm', 'cm', 'inch']).required('واحد اندازه‌گیری الزامی است'),
  category: yup.string().required('دسته‌بندی الزامی است'),
  description: yup.string().required('توضیحات الزامی است'),
  isActive: yup.boolean(),
});

type FormData = yup.InferType<typeof schema>;

const categories = [
  'کاغذ',
  'کارت',
  'بروشور',
  'پوستر',
  'بسته‌بندی',
  'تبلیغاتی',
  'سایر'
];

const units = [
  { value: 'mm', label: 'میلی‌متر (mm)' },
  { value: 'cm', label: 'سانتی‌متر (cm)' },
  { value: 'inch', label: 'اینچ (inch)' },
];

export const SizeForm: React.FC<SizeFormProps> = ({
  open,
  onClose,
  size,
}) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const createSizeMutation = useCreateSize();
  const updateSizeMutation = useUpdateSize();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      width: 0,
      height: 0,
      unit: 'mm',
      category: '',
      description: '',
      isActive: true,
    },
  });

  const watchedWidth = watch('width');
  const watchedHeight = watch('height');
  const watchedUnit = watch('unit');

  useEffect(() => {
    if (size) {
      reset({
        name: size.name,
        width: size.width,
        height: size.height,
        unit: size.unit,
        category: size.category,
        description: size.description,
        isActive: size.isActive,
      });
    } else {
      reset({
        name: '',
        width: 0,
        height: 0,
        unit: 'mm',
        category: '',
        description: '',
        isActive: true,
      });
    }
  }, [size, reset]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      if (size) {
        await updateSizeMutation.mutateAsync({
          id: size.id,
          ...data,
        });
      } else {
        await createSizeMutation.mutateAsync(data as any);
      }
      onClose();
    } catch (error) {
      console.error('Error saving size:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  // تبدیل واحدها
  const convertToMm = (value: number, unit: string) => {
    switch (unit) {
      case 'cm':
        return value * 10;
      case 'inch':
        return value * 25.4;
      default:
        return value;
    }
  };

  const convertFromMm = (value: number, unit: string) => {
    switch (unit) {
      case 'cm':
        return value / 10;
      case 'inch':
        return value / 25.4;
      default:
        return value;
    }
  };

  const getSizeInMm = () => {
    const widthInMm = convertToMm(watchedWidth || 0, watchedUnit);
    const heightInMm = convertToMm(watchedHeight || 0, watchedUnit);
    return { width: widthInMm, height: heightInMm };
  };

  const getSizeInCm = () => {
    const { width, height } = getSizeInMm();
    return {
      width: convertFromMm(width, 'cm'),
      height: convertFromMm(height, 'cm'),
    };
  };

  const getSizeInInch = () => {
    const { width, height } = getSizeInMm();
    return {
      width: convertFromMm(width, 'inch'),
      height: convertFromMm(height, 'inch'),
    };
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            {size ? 'ویرایش اندازه' : 'ایجاد اندازه جدید'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* نمایش اندازه در واحدهای مختلف */}
            {watchedWidth > 0 && watchedHeight > 0 && (
              <Box sx={{ display: 'flex', gap: 1, fontSize: '0.875rem' }}>
                <Typography variant="body2" color="text.secondary">
                  {watchedWidth} × {watchedHeight} {watchedUnit}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  =
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {getSizeInCm().width.toFixed(1)} × {getSizeInCm().height.toFixed(1)} cm
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  =
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {getSizeInInch().width.toFixed(2)} × {getSizeInInch().height.toFixed(2)} inch
                </Typography>
              </Box>
            )}
            <Button
              onClick={handleClose}
              disabled={isSubmitting}
              startIcon={<CloseIcon />}
            >
              بستن
            </Button>
          </Box>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* اطلاعات اصلی */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                اطلاعات اصلی
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام اندازه *"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.category}>
                    <InputLabel>دسته‌بندی *</InputLabel>
                    <Select {...field}>
                      {categories.map((category) => (
                        <MenuItem key={category} value={category}>
                          {category}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.category && (
                      <Typography variant="caption" color="error">
                        {errors.category.message}
                      </Typography>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* ابعاد */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                ابعاد
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} sm={4}>
              <Controller
                name="width"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="عرض *"
                    type="number"
                    fullWidth
                    error={!!errors.width}
                    helperText={errors.width?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <Controller
                name="height"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="ارتفاع *"
                    type="number"
                    fullWidth
                    error={!!errors.height}
                    helperText={errors.height?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <Controller
                name="unit"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.unit}>
                    <InputLabel>واحد اندازه‌گیری *</InputLabel>
                    <Select {...field}>
                      {units.map((unit) => (
                        <MenuItem key={unit.value} value={unit.value}>
                          {unit.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.unit && (
                      <Typography variant="caption" color="error">
                        {errors.unit.message}
                      </Typography>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* توضیحات */}
            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="توضیحات *"
                    fullWidth
                    multiline
                    rows={3}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
            </Grid>

            {/* وضعیت */}
            <Grid item xs={12}>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.value}
                        onChange={field.onChange}
                        color="primary"
                      />
                    }
                    label="اندازه فعال"
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting && <CircularProgress size={20} />}
          >
            {isSubmitting
              ? 'در حال ذخیره...'
              : size
              ? 'به‌روزرسانی'
              : 'ایجاد'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
