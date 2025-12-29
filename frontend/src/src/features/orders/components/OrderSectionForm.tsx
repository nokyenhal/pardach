import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Card,
  CardContent,
  CardActions,
  Chip,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useQuery } from '@tanstack/react-query';
import { designsApi } from '../../../services/api/designs';
import { ordersApi } from '../../../services/api/orders';

const sectionSchema = yup.object({
  design: yup.string(),
  location: yup.string().required('انتخاب موقعیت چاپ الزامی است'),
  color: yup.string().required('رنگ پارچه الزامی است'),
  notes: yup.string(),
  sizes: yup.array().min(1, 'حداقل یک اندازه باید تعریف شود'),
});

const sizeSchema = yup.object({
  size: yup.string().required('اندازه الزامی است'),
  quantity: yup.number().min(1, 'تعداد باید حداقل 1 باشد').required('تعداد الزامی است'),
  price: yup.number().min(0, 'قیمت نمی‌تواند منفی باشد').required('قیمت الزامی است'),
});

interface OrderSectionSize {
  size: string;
  quantity: number;
  price: number;
}

interface OrderSectionFormData {
  id?: string;
  design?: string;
  location: string;
  color: string;
  notes?: string;
  sizes: OrderSectionSize[];
}

interface OrderSectionFormProps {
  section?: OrderSectionFormData | null;
  onSave: (section: OrderSectionFormData) => void;
  onCancel: () => void;
}

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const AVAILABLE_COLORS = [
  'سفید', 'سیاه', 'قرمز', 'آبی', 'سبز', 'زرد', 'نارنجی', 'بنفش',
  'صورتی', 'قهوه‌ای', 'خاکستری', 'کرم', 'طلایی', 'نقره‌ای'
];

export const OrderSectionForm: React.FC<OrderSectionFormProps> = ({
  section,
  onSave,
  onCancel,
}) => {
  const [newSize, setNewSize] = useState<OrderSectionSize>({
    size: '',
    quantity: 1,
    price: 0,
  });

  const methods = useForm<OrderSectionFormData>({
    resolver: yupResolver(sectionSchema) as any,
    defaultValues: section || {
      design: '',
      location: '',
      color: '',
      notes: '',
      sizes: [],
    },
  });

  const { control, handleSubmit, watch, setValue, formState: { errors } } = methods;
  const sizes = watch('sizes') || [];

  // Fetch designs
  const { data: designsResponse, isLoading: designsLoading } = useQuery({
    queryKey: ['designs'],
    queryFn: async () => {
      const response = await designsApi.getDesigns({ page_size: 100 });
      return response.data;
    },
  });

  const designs = designsResponse?.results || [];

  // Fetch print locations
  const { data: locationsResponse, isLoading: locationsLoading } = useQuery({
    queryKey: ['print-locations'],
    queryFn: async () => {
      const response = await ordersApi.getPrintLocations();
      return response.data;
    },
  });

  const locations = Array.isArray(locationsResponse) ? locationsResponse : (locationsResponse?.results || []);

  const handleAddSize = () => {
    if (newSize.size && newSize.quantity > 0 && newSize.price >= 0) {
      const updatedSizes = [...sizes, { ...newSize }];
      setValue('sizes', updatedSizes);
      setNewSize({ size: '', quantity: 1, price: 0 });
    }
  };

  const handleRemoveSize = (index: number) => {
    const updatedSizes = sizes.filter((_, i) => i !== index);
    setValue('sizes', updatedSizes);
  };

  const onSubmit = (data: OrderSectionFormData) => {
    onSave(data);
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit as any)}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Controller
            name="design"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel>طرح (اختیاری)</InputLabel>
                <Select
                  {...field}
                  value={field.value || ''}
                  disabled={designsLoading}
                >
                  <MenuItem value="">
                    <em>بدون طرح</em>
                  </MenuItem>
                  {designs.map((design) => (
                    <MenuItem key={design.id} value={design.id}>
                      {design.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="location"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.location}>
                <InputLabel>موقعیت چاپ *</InputLabel>
                <Select
                  {...field}
                  value={field.value || ''}
                  disabled={locationsLoading}
                >
                  {locations.map((location) => (
                    <MenuItem key={location.id} value={location.id}>
                      {location.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
          {errors.location && (
            <Typography variant="caption" color="error">
              {errors.location.message}
            </Typography>
          )}
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.color}>
                <InputLabel>رنگ پارچه *</InputLabel>
                <Select
                  {...field}
                  value={field.value || ''}
                >
                  {AVAILABLE_COLORS.map((color) => (
                    <MenuItem key={color} value={color}>
                      {color}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
          {errors.color && (
            <Typography variant="caption" color="error">
              {errors.color.message}
            </Typography>
          )}
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="notes"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="یادداشت‌ها"
                multiline
                rows={3}
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            اندازه‌ها و تعداد
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={3}>
              <FormControl fullWidth>
                <InputLabel>اندازه</InputLabel>
                <Select
                  value={newSize.size}
                  onChange={(e) => setNewSize({ ...newSize, size: e.target.value })}
                >
                  {AVAILABLE_SIZES.map((size) => (
                    <MenuItem key={size} value={size}>
                      {size}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="تعداد"
                type="number"
                value={newSize.quantity}
                onChange={(e) => setNewSize({ ...newSize, quantity: parseInt(e.target.value) || 0 })}
                inputProps={{ min: 1 }}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="قیمت (تومان)"
                type="number"
                value={newSize.price}
                onChange={(e) => setNewSize({ ...newSize, price: parseFloat(e.target.value) || 0 })}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddSize}
                disabled={!newSize.size || newSize.quantity <= 0 || newSize.price < 0}
              >
                افزودن
              </Button>
            </Grid>
          </Grid>

          {sizes.length === 0 ? (
            <Alert severity="info">
              هیچ اندازه‌ای تعریف نشده است. لطفاً حداقل یک اندازه اضافه کنید.
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {sizes.map((size, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="h6">
                          {size.size}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveSize(index)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        تعداد: {size.quantity}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        قیمت: {size.price.toLocaleString()} تومان
                      </Typography>
                      <Typography variant="body2" color="primary">
                        مجموع: {(size.quantity * size.price).toLocaleString()} تومان
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {errors.sizes && (
            <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
              {errors.sizes.message}
            </Typography>
          )}
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
        <Button
          variant="outlined"
          startIcon={<CancelIcon />}
          onClick={onCancel}
        >
          انصراف
        </Button>
        <Button
          type="submit"
          variant="contained"
          startIcon={<SaveIcon />}
        >
          ذخیره
        </Button>
      </Box>
    </Box>
  );
};
