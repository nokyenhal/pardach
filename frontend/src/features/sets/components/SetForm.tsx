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
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Divider,
  Alert,
  Stack,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Preview as PreviewIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useCreateSet, useUpdateSet } from '../hooks/useSets';
import { CatalogSelectionModal } from './CatalogSelectionModal';
import { SetPreviewModal } from './SetPreviewModal';

interface SetFormProps {
  open: boolean;
  onClose: () => void;
  set?: {
    id: string;
    name: string;
    description: string;
    category: string;
    items: SetItem[];
    price: number;
    image: string;
    isActive: boolean;
    tags: string[];
  } | null;
}

interface SetItem {
  id: string;
  name: string;
  designId: string;
  designName: string;
  designCode: string;
  designImage: string;
  quantity: number;
  specifications: Record<string, any>;
}

const schema = yup.object({
  name: yup.string().required('نام ست الزامی است'),
  description: yup.string().required('توضیحات الزامی است'),
  category: yup.string().required('دسته‌بندی الزامی است'),
  price: yup.number().min(0, 'قیمت نمی‌تواند منفی باشد').required('قیمت الزامی است'),
  isActive: yup.boolean(),
  tags: yup.array().of(yup.string()),
  items: yup.array().of(
    yup.object({
      name: yup.string().required('نام آیتم الزامی است'),
      designId: yup.string().required('انتخاب طرح الزامی است'),
      designName: yup.string().required('نام طرح الزامی است'),
      designCode: yup.string().required('کد طرح الزامی است'),
      designImage: yup.string().required('تصویر طرح الزامی است'),
      quantity: yup.number().min(1, 'تعداد باید حداقل 1 باشد').required('تعداد الزامی است'),
      specifications: yup.object(),
    })
  ).min(1, 'حداقل یک آیتم باید اضافه شود'),
});

type FormData = yup.InferType<typeof schema>;

const categories = [
  'اداری',
  'رستوران',
  'عروسی',
  'آموزشی',
  'تبلیغاتی',
  'شخصی',
  'سایر'
];

const itemTypes = [
  'آستین',
  'پانچک',
  'دامن',
  'رکب',
  'تویی',
  'بنک',
  'بارانی',
  'سایر'
];

export const SetForm: React.FC<SetFormProps> = ({
  open,
  onClose,
  set,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [availableDesigns, setAvailableDesigns] = useState<any[]>([]);

  const createSetMutation = useCreateSet();
  const updateSetMutation = useUpdateSet();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      price: 0,
      isActive: true,
      tags: [],
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedItems = watch('items');

  useEffect(() => {
    if (set) {
      reset({
        name: set.name,
        description: set.description,
        category: set.category,
        price: set.price,
        isActive: set.isActive,
        tags: set.tags || [],
        items: set.items || [],
      });
    } else {
      reset({
        name: '',
        description: '',
        category: '',
        price: 0,
        isActive: true,
        tags: [],
        items: [],
      });
    }
  }, [set, reset]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      if (set) {
        await updateSetMutation.mutateAsync({
          id: set.id,
          ...data,
        });
      } else {
        await createSetMutation.mutateAsync({ ...data, user_template: '' } as any);
      }
      onClose();
    } catch (error) {
      console.error('Error saving set:', error);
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
    append({
      name: '',
      designId: '',
      designName: '',
      designCode: '',
      designImage: '',
      quantity: 1,
      specifications: {},
    } as any);
  };

  const removeItem = (index: number) => {
    remove(index);
  };

  const openCatalogModal = (itemIndex: number) => {
    setSelectedItemIndex(itemIndex);
    setCatalogModalOpen(true);
  };

  const handleDesignSelect = (design: any) => {
    if (selectedItemIndex !== null) {
      setValue(`items.${selectedItemIndex}.designId`, design.id);
      setValue(`items.${selectedItemIndex}.designName`, design.name);
      setValue(`items.${selectedItemIndex}.designCode`, design.code);
      setValue(`items.${selectedItemIndex}.designImage`, design.image);
    }
    setCatalogModalOpen(false);
    setSelectedItemIndex(null);
  };

  const handlePreview = () => {
    setPreviewModalOpen(true);
  };

  const calculateTotalPrice = () => {
    return watchedItems.reduce((total, item) => {
      return total + (item.quantity * ((item.specifications as any)?.price || 0));
    }, 0);
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              {set ? 'ویرایش ست' : 'ایجاد ست جدید'}
            </Typography>
            <Box>
              <Button
                startIcon={<PreviewIcon />}
                onClick={handlePreview}
                disabled={watchedItems.length === 0}
                sx={{ mr: 1 }}
              >
                پیش‌نمایش
              </Button>
              <IconButton onClick={handleClose} disabled={isSubmitting}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {/* اطلاعات اصلی ست */}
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
                      label="نام ست *"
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

              <Grid item xs={12} sm={6}>
                <Controller
                  name="price"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="قیمت کل (تومان) *"
                      type="number"
                      fullWidth
                      error={!!errors.price}
                      helperText={errors.price?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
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
                      label="ست فعال"
                    />
                  )}
                />
              </Grid>

              {/* آیتم‌های ست */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    آیتم‌های ست
                  </Typography>
                  <Button
                    startIcon={<AddIcon />}
                    onClick={addItem}
                    variant="outlined"
                    size="small"
                  >
                    افزودن آیتم
                  </Button>
                </Box>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              {fields.map((field, index) => (
                <Grid item xs={12} key={field.id}>
                  <Card sx={{ border: 1, borderColor: 'divider' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1">آیتم {index + 1}</Typography>
                        <IconButton
                          onClick={() => removeItem(index)}
                          color="error"
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>

                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={4}>
                          <Controller
                            name={`items.${index}.name`}
                            control={control}
                            render={({ field }) => (
                              <FormControl fullWidth error={!!errors.items?.[index]?.name}>
                                <InputLabel>نوع آیتم *</InputLabel>
                                <Select {...field}>
                                  {itemTypes.map((type) => (
                                    <MenuItem key={type} value={type}>
                                      {type}
                                    </MenuItem>
                                  ))}
                                </Select>
                                {errors.items?.[index]?.name && (
                                  <Typography variant="caption" color="error">
                                    {errors.items[index]?.name?.message}
                                  </Typography>
                                )}
                              </FormControl>
                            )}
                          />
                        </Grid>

                        <Grid item xs={12} sm={4}>
                          <Controller
                            name={`items.${index}.quantity`}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                label="تعداد *"
                                type="number"
                                fullWidth
                                error={!!errors.items?.[index]?.quantity}
                                helperText={errors.items?.[index]?.quantity?.message}
                              />
                            )}
                          />
                        </Grid>

                        <Grid item xs={12} sm={4}>
                          <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<SearchIcon />}
                            onClick={() => openCatalogModal(index)}
                            sx={{ height: '56px' }}
                          >
                            انتخاب طرح
                          </Button>
                        </Grid>

                        {/* نمایش طرح انتخاب شده */}
                        {watchedItems[index]?.designImage && (
                          <Grid item xs={12}>
                            <Card sx={{ maxWidth: 200 }}>
                              <CardMedia
                                component="img"
                                height="120"
                                image={watchedItems[index].designImage}
                                alt={watchedItems[index].designName}
                                sx={{ objectFit: 'cover' }}
                              />
                              <CardContent>
                                <Typography variant="body2" noWrap>
                                  {watchedItems[index].designName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  کد: {watchedItems[index].designCode}
                                </Typography>
                              </CardContent>
                            </Card>
                          </Grid>
                        )}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              ))}

              {/* خلاصه قیمت */}
              {watchedItems.length > 0 && (
                <Grid item xs={12}>
                  <Alert severity="info">
                    <Typography variant="body2">
                      مجموع قیمت آیتم‌ها: {calculateTotalPrice().toLocaleString()} تومان
                    </Typography>
                  </Alert>
                </Grid>
              )}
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
                : set
                ? 'به‌روزرسانی'
                : 'ایجاد'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* مودال انتخاب طرح از کاتالوگ */}
      <CatalogSelectionModal
        open={catalogModalOpen}
        onClose={() => setCatalogModalOpen(false)}
        onSelect={handleDesignSelect}
        availableDesigns={availableDesigns}
      />

      {/* مودال پیش‌نمایش ست */}
      <SetPreviewModal
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        setData={{
          name: watch('name'),
          description: watch('description'),
          items: watchedItems.map((item: any) => ({ ...item, id: item.id || Date.now().toString() })),
        }}
        availableDesigns={availableDesigns}
      />
    </>
  );
};
