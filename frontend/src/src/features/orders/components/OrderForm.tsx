import React, { useState, useEffect } from 'react';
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
  Chip,
  IconButton,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useCreateOrder, useUpdateOrder } from '../hooks/useOrders';
import { useCustomers } from '../../customers/hooks/useCustomers';

import { Order } from '../../../shared/types/orders.types';

interface OrderFormProps {
  open: boolean;
  onClose: () => void;
  order?: Order | null;
}

const schema = yup.object({
  customer: yup.string().required('انتخاب مشتری الزامی است'),
  template: yup.string(),
  order_type: yup.string().required('نوع سفارش الزامی است'),
  due_date: yup.string().required('تاریخ تحویل الزامی است'),
  notes: yup.string(),
  business: yup.string(),
  assigned_designer: yup.string(),
  sections: yup.array().of(
    yup.object({
      location: yup.string().required('انتخاب موقعیت چاپ الزامی است'),
      design: yup.string(),
      color: yup.string().required('رنگ پارچه الزامی است'),
      notes: yup.string(),
      customer_reference_image: yup.string(),
    })
  ).min(1, 'حداقل یک بخش باید اضافه شود'),
});

type FormData = yup.InferType<typeof schema>;

export const OrderForm: React.FC<OrderFormProps> = ({
  open,
  onClose,
  order,
}) => {
  const { customers } = useCustomers();
  const createOrderMutation = useCreateOrder();
  const updateOrderMutation = useUpdateOrder();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      customer: '',
      template: '',
      order_type: 'online',
      due_date: '',
      notes: '',
      business: '',
      assigned_designer: '',
      sections: [{ location: '', design: '', color: '', notes: '', customer_reference_image: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'sections',
  });

  useEffect(() => {
    if (order) {
      reset({
        customer: order.customer?.id || '',
        template: order.template?.id || '',
        order_type: order.order_type || 'online',
        due_date: order.due_date || '',
        notes: order.notes || '',
        business: order.business?.id || '',
        assigned_designer: order.assigned_designer?.id || '',
        sections: order.sections ? order.sections.map((section: any) => ({
          location: typeof section.location === 'string' ? section.location : (section.location?.id || section.section?.id || ''),
          design: typeof section.design === 'string' ? section.design : (section.design?.id || ''),
          color: section.color || '',
          notes: section.notes || '',
          customer_reference_image: section.customer_reference_image || '',
        })) : [{ location: '', design: '', color: '', notes: '', customer_reference_image: '' }],
      });
    } else {
      reset({
        customer: '',
        template: '',
        order_type: 'online',
        due_date: '',
        notes: '',
        business: '',
        assigned_designer: '',
        sections: [{ location: '', design: '', color: '', notes: '', customer_reference_image: '' }],
      });
    }
  }, [order, reset]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      if (order) {
        await updateOrderMutation.mutateAsync({
          id: order.id,
          data: {
            ...data,
            sections: data.sections?.map((section: any) => ({
              id: section.id,
              location: section.location,
              design: section.design,
              color: section.color || '',
              notes: section.notes,
              customer_reference_image: section.customer_reference_image,
            })),
          } as any,
        });
      } else {
        await createOrderMutation.mutateAsync({
          ...data,
          customer: data.customer || '',
          sections: data.sections?.map((section: any) => ({
            location: section.location || '',
            design: section.design,
            color: section.color || '',
            notes: section.notes,
            customer_reference_image: section.customer_reference_image,
          })),
        } as any);
      }
      onClose();
    } catch (error) {
      console.error('Error saving order:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const addItem = () => {
    append({ location: '', design: '', color: '', notes: '', customer_reference_image: '' });
  };

  const removeItem = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        {order ? 'ویرایش سفارش' : 'ایجاد سفارش جدید'}
      </DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="customer"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.customer}>
                    <InputLabel>مشتری *</InputLabel>
                    <Select {...field}>
                      {(Array.isArray(customers) ? customers : []).map((customer: any) => (
                        <MenuItem key={customer.id} value={customer.id}>
                          {customer.name || customer.username || customer.first_name || customer.id}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.customer && (
                      <Typography variant="caption" color="error">
                        {errors.customer.message}
                      </Typography>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12} sm={3}>
              <Controller
                name="order_type"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.order_type}>
                    <InputLabel>نوع سفارش *</InputLabel>
                    <Select {...field}>
                      <MenuItem value="online">آنلاین</MenuItem>
                      <MenuItem value="onsite">در محل</MenuItem>
                      <MenuItem value="phone">تلفنی</MenuItem>
                    </Select>
                    {errors.order_type && (
                      <Typography variant="caption" color="error">
                        {errors.order_type.message}
                      </Typography>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12} sm={3}>
              <Controller
                name="due_date"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ تحویل *"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.due_date}
                    helperText={errors.due_date?.message}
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
                    label="یادداشت‌ها"
                    fullWidth
                    multiline
                    rows={2}
                    error={!!errors.notes}
                    helperText={errors.notes?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">آیتم‌های سفارش</Typography>
                <Button
                  startIcon={<AddIcon />}
                  onClick={addItem}
                  variant="outlined"
                  size="small"
                >
                  افزودن آیتم
                </Button>
              </Box>
            </Grid>

            {fields.map((field, index) => (
              <Grid item xs={12} key={field.id}>
                <Box sx={{ border: 1, borderColor: 'divider', p: 2, borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle1">آیتم {index + 1}</Typography>
                    {fields.length > 1 && (
                      <IconButton
                        onClick={() => removeItem(index)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Controller
                        name={`sections.${index}.location`}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="موقعیت چاپ *"
                            fullWidth
                            error={!!errors.sections?.[index]?.location}
                            helperText={errors.sections?.[index]?.location?.message}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Controller
                        name={`sections.${index}.design`}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="طرح"
                            fullWidth
                            error={!!errors.sections?.[index]?.design}
                            helperText={errors.sections?.[index]?.design?.message}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Controller
                        name={`sections.${index}.color`}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="رنگ پارچه *"
                            fullWidth
                            error={!!errors.sections?.[index]?.color}
                            helperText={errors.sections?.[index]?.color?.message}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Controller
                        name={`sections.${index}.notes`}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="یادداشت"
                            fullWidth
                            multiline
                            rows={2}
                            error={!!errors.sections?.[index]?.notes}
                            helperText={errors.sections?.[index]?.notes?.message}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            ))}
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
              : order
              ? 'به‌روزرسانی'
              : 'ایجاد'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
