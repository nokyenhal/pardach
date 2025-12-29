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
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../../../shared/types/workshop.types';
import { useWorkOrders } from '../hooks/useWorkshop';

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTaskRequest | UpdateTaskRequest) => void;
  initialData?: Partial<Task>;
  isLoading?: boolean;
}

const schema = yup.object({
  work_order: yup.string().required('انتخاب سفارش کار الزامی است'),
  print_process: yup.string().optional(),
  section: yup.string().required('بخش الزامی است'),
  title: yup.string().required('عنوان تسک الزامی است'),
  description: yup.string().optional(),
  priority: yup.string().required('اولویت الزامی است'),
  assigned_to: yup.string().optional(),
  estimated_hours: yup.number().min(0).optional(),
  notes: yup.string().optional(),
  meta: yup.object().optional(),
});

const PRIORITY_LEVELS = [
  { value: 'low', label: 'کم' },
  { value: 'normal', label: 'عادی' },
  { value: 'high', label: 'بالا' },
  { value: 'urgent', label: 'فوری' },
];

export const TaskForm: React.FC<TaskFormProps> = ({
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
      print_process: initialData?.print_process || '',
      section: initialData?.section || '',
      title: initialData?.title || '',
      description: initialData?.description || '',
      priority: initialData?.priority || 'normal',
      assigned_to: (typeof initialData?.assigned_to === 'string' ? initialData.assigned_to : initialData?.assigned_to?.id) || '',
      estimated_hours: initialData?.estimated_hours || 0,
      notes: initialData?.notes || '',
      meta: initialData?.meta || {},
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
        {initialData ? 'ویرایش تسک' : 'ایجاد تسک جدید'}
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
                          {(workOrder as any).order_title || workOrder.order_number || workOrder.id} - {(workOrder as any).workshop_name || ''}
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
                name="print_process"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.print_process}>
                    <InputLabel>فرایند چاپ (اختیاری)</InputLabel>
                    <Select {...field} label="فرایند چاپ (اختیاری)">
                      <MenuItem value="">بدون فرایند چاپ</MenuItem>
                      {/* TODO: Add print processes options */}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="section"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="بخش"
                    error={!!errors.section}
                    helperText={errors.section?.message}
                  />
                )}
              />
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

            <Grid item xs={12}>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="عنوان تسک"
                    error={!!errors.title}
                    helperText={errors.title?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={3}
                    label="توضیحات"
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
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

            <Grid item xs={12} sm={6}>
              <Controller
                name="estimated_hours"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type="number"
                    label="ساعات تخمینی"
                    error={!!errors.estimated_hours}
                    helperText={errors.estimated_hours?.message}
                    inputProps={{ min: 0, step: 0.5 }}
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
                    rows={2}
                    label="یادداشت‌ها"
                    error={!!errors.notes}
                    helperText={errors.notes?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                پارامترهای اضافی (JSON)
              </Typography>
              <Controller
                name="meta"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={4}
                    placeholder='{"temperature": 180, "pressure": 2.5, "time_seconds": 30}'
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