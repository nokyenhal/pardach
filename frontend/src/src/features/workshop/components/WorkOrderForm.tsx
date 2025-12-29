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
import { WorkOrder, CreateWorkOrderRequest, UpdateWorkOrderRequest } from '../../../shared/types/workshop.types';
import { useWorkshops } from '../hooks/useWorkshop';

interface WorkOrderFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateWorkOrderRequest | UpdateWorkOrderRequest) => void;
  initialData?: Partial<WorkOrder>;
  isLoading?: boolean;
}

const schema = yup.object({
  workshop: yup.string().required('انتخاب کارگاه الزامی است'),
  order: yup.string().required('انتخاب سفارش الزامی است'),
  order_type: yup.string().required('نوع سفارش الزامی است'),
  priority: yup.string().required('اولویت الزامی است'),
  customer: yup.string().optional(),
  business_customer: yup.string().optional(),
  notes: yup.object().optional(),
});

const ORDER_TYPES = [
  { value: 'print', label: 'چاپ' },
  { value: 'design', label: 'طراحی' },
  { value: 'both', label: 'طراحی و چاپ' },
];

const PRIORITY_LEVELS = [
  { value: 'low', label: 'کم' },
  { value: 'normal', label: 'عادی' },
  { value: 'high', label: 'بالا' },
  { value: 'urgent', label: 'فوری' },
];

export const WorkOrderForm: React.FC<WorkOrderFormProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}) => {
  const { data: workshopsData } = useWorkshops();
  const workshops = workshopsData?.data || [];
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      workshop: (typeof initialData?.workshop === 'string' ? initialData.workshop : initialData?.workshop?.id) || '',
      order: (typeof initialData?.order === 'string' ? initialData.order : initialData?.order?.id) || '',
      order_type: initialData?.order_type || 'print',
      priority: initialData?.priority || 'normal',
      customer: (typeof initialData?.customer === 'string' ? initialData.customer : initialData?.customer?.id) || '',
      business_customer: (typeof initialData?.business_customer === 'string' ? initialData.business_customer : initialData?.business_customer?.id) || '',
      notes: initialData?.notes || {},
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
        {initialData ? 'ویرایش سفارش کار' : 'ایجاد سفارش کار جدید'}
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
                name="order"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="شناسه سفارش"
                    error={!!errors.order}
                    helperText={errors.order?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="order_type"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.order_type}>
                    <InputLabel>نوع سفارش</InputLabel>
                    <Select {...field} label="نوع سفارش">
                      {ORDER_TYPES.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.order_type && (
                <Typography color="error" variant="caption">
                  {errors.order_type.message}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.priority}>
                    <InputLabel>اولویت</InputLabel>
                    <Select {...field} label="اولویت">
                      {PRIORITY_LEVELS.map((priority) => (
                        <MenuItem key={priority.value} value={priority.value}>
                          {priority.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.priority && (
                <Typography color="error" variant="caption">
                  {errors.priority.message}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="customer"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="مشتری (اختیاری)"
                    error={!!errors.customer}
                    helperText={errors.customer?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="business_customer"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="مشتری کسب‌وکار (اختیاری)"
                    error={!!errors.business_customer}
                    helperText={errors.business_customer?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                یادداشت‌ها (JSON)
              </Typography>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={4}
                    placeholder='{"measurements": {}, "selections": [], "options": {}}'
                    value={JSON.stringify(field.value, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        field.onChange(parsed);
                      } catch {
                        // Invalid JSON, keep the text value
                      }
                    }}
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