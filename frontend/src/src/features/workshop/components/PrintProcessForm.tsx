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
import { PrintProcess, CreatePrintProcessRequest, UpdatePrintProcessRequest } from '../../../shared/types/workshop.types';
import { useWorkOrders } from '../hooks/useWorkshop';

interface PrintProcessFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePrintProcessRequest | UpdatePrintProcessRequest) => void;
  initialData?: Partial<PrintProcess>;
  isLoading?: boolean;
}

const schema = yup.object({
  work_order: yup.string().required('انتخاب سفارش کار الزامی است'),
  stage: yup.string().required('مرحله الزامی است'),
  assigned_to: yup.string().optional(),
  notes: yup.string().optional(),
});

const STAGE_CHOICES = [
  { value: 'setdesign', label: 'ست‌بندی' },
  { value: 'paper_print', label: 'چاپ روی کاغذ' },
  { value: 'heat_press', label: 'پرس حرارتی' },
  { value: 'cutting', label: 'برش' },
  { value: 'packaging', label: 'بسته‌بندی' },
];

export const PrintProcessForm: React.FC<PrintProcessFormProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}) => {
  const { data: workOrdersData } = useWorkOrders();
  const workOrders = workOrdersData?.data?.results || [];
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      work_order: initialData?.work_order || '',
      stage: initialData?.stage || '',
      assigned_to: typeof initialData?.assigned_to === 'string' ? initialData.assigned_to : (initialData?.assigned_to?.id || ''),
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
        {initialData ? 'ویرایش فرایند چاپ' : 'ایجاد فرایند چاپ جدید'}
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
                name="work_order"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.work_order}>
                    <InputLabel>سفارش کار</InputLabel>
                    <Select {...field} label="سفارش کار">
                      {workOrders.map((workOrder) => (
                        <MenuItem key={workOrder.id} value={workOrder.id}>
                          {workOrder.order?.order_number || workOrder.order_number || `سفارش #${workOrder.id}`} - {workOrder.workshop_name || (typeof workOrder.workshop === 'object' ? workOrder.workshop?.name : workOrder.workshop) || 'نامشخص'}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.work_order && (
                <Typography color="error" variant="caption">
                  {errors.work_order.message}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="stage"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.stage}>
                    <InputLabel>مرحله</InputLabel>
                    <Select {...field} label="مرحله">
                      {STAGE_CHOICES.map((stage) => (
                        <MenuItem key={stage.value} value={stage.value}>
                          {stage.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.stage && (
                <Typography color="error" variant="caption">
                  {errors.stage.message}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="assigned_to"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="اختصاص به (اختیاری)"
                    error={!!errors.assigned_to}
                    helperText={errors.assigned_to?.message}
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
