import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Tooltip,
  Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogMetaApi } from '../../../services/api/catalog-meta';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useNavigate } from 'react-router-dom';

interface FamilyFormData {
  name: string;
  description: string;
  color: string;
  icon?: string;
}

interface Family {
  id: string;
  name: string;
  description: string;
  color: string;
  icon?: string;
  created_at: string;
  updated_at: string;
  designs_count?: number;
}

const schema = yup.object({
  name: yup
    .string()
    .required('نام خانواده الزامی است')
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد'),
  description: yup
    .string()
    .required('توضیحات الزامی است')
    .min(5, 'توضیحات باید حداقل ۵ کاراکتر باشد'),
  color: yup
    .string()
    .required('رنگ الزامی است')
    .matches(/^#[0-9A-F]{6}$/i, 'رنگ باید در فرمت هگز باشد'),
  icon: yup.string(),
});

const predefinedColors = [
  '#f44336', '#e91e63', '#9c27b0', '#673ab7',
  '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4',
  '#009688', '#4caf50', '#8bc34a', '#cddc39',
  '#ffeb3b', '#ffc107', '#ff9800', '#ff5722',
];

const FamilyManagementPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingFamily, setEditingFamily] = useState<Family | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FamilyFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      color: '#2196f3',
    },
  });

  // Fetch families
  const { data: families = [], isLoading, error } = useQuery({
    queryKey: ['families'],
    queryFn: catalogMetaApi.getFamilies,
  });

  // Create family mutation
  const createFamilyMutation = useMutation({
    mutationFn: (data: FamilyFormData) => catalogMetaApi.createFamily(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      setOpenDialog(false);
      reset();
    },
  });

  // Update family mutation
  const updateFamilyMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FamilyFormData }) =>
      catalogMetaApi.updateFamily(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      setOpenDialog(false);
      setEditingFamily(null);
      reset();
    },
  });

  // Delete family mutation
  const deleteFamilyMutation = useMutation({
    mutationFn: (id: string) => catalogMetaApi.deleteFamily(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
    },
  });

  const handleOpenDialog = (family?: Family) => {
    if (family) {
      setEditingFamily(family);
      setValue('name', family.name);
      setValue('description', family.description);
      setValue('color', family.color);
      setValue('icon', family.icon || '');
    } else {
      setEditingFamily(null);
      reset();
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingFamily(null);
    reset();
  };

  const onSubmit = (data: FamilyFormData) => {
    if (editingFamily) {
      updateFamilyMutation.mutate({ id: editingFamily.id, data });
    } else {
      createFamilyMutation.mutate(data);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('آیا از حذف این خانواده اطمینان دارید؟')) {
      deleteFamilyMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری خانواده‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
        </Alert>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate('/catalog')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            مدیریت خانواده‌ها
          </Typography>
        </Box>

        {/* Actions */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="body1" color="text.secondary">
            {families.length} خانواده موجود
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            افزودن خانواده
          </Button>
        </Box>

        {/* Families Grid */}
        <Grid container spacing={3}>
          {families.map((family) => (
            <Grid item xs={12} sm={6} md={4} key={family.id}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Avatar
                      sx={{
                        bgcolor: family.color,
                        width: 40,
                        height: 40,
                      }}
                    >
                      {family.icon ? (
                        <ImageIcon />
                      ) : (
                        family.name.charAt(0).toUpperCase()
                      )}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" component="h3">
                        {family.name}
                      </Typography>
                      <Chip
                        label={`${family.designs_count || 0} طرح`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {family.description}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ایجاد شده در {new Date(family.created_at).toLocaleDateString('fa-IR')}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => handleOpenDialog(family)}
                  >
                    ویرایش
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => handleDelete(family.id)}
                    disabled={deleteFamilyMutation.isPending}
                  >
                    حذف
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Create/Edit Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {editingFamily ? 'ویرایش خانواده' : 'افزودن خانواده جدید'}
          </DialogTitle>
          <form onSubmit={handleSubmit(onSubmit as any)}>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    {...register('name')}
                    fullWidth
                    label="نام خانواده"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    {...register('description')}
                    fullWidth
                    multiline
                    rows={3}
                    label="توضیحات"
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    {...register('color')}
                    fullWidth
                    label="رنگ"
                    error={!!errors.color}
                    helperText={errors.color?.message}
                    InputProps={{
                      startAdornment: (
                        <Box
                          sx={{
                            width: 20,
                            height: 20,
                            bgcolor: watch('color') || '#2196f3',
                            borderRadius: 1,
                            mr: 1,
                          }}
                        />
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    انتخاب رنگ:
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {predefinedColors.map((color) => (
                      <Box
                        key={color}
                        sx={{
                          width: 30,
                          height: 30,
                          bgcolor: color,
                          borderRadius: 1,
                          cursor: 'pointer',
                          border: watch('color') === color ? '2px solid #000' : '1px solid #ccc',
                        }}
                        onClick={() => setValue('color', color)}
                      />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    {...register('icon')}
                    fullWidth
                    label="آیکون (اختیاری)"
                    placeholder="نام آیکون Material-UI"
                    helperText="نام آیکون Material-UI (مثل: Home, Star, Favorite)"
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>
                انصراف
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={createFamilyMutation.isPending || updateFamilyMutation.isPending}
              >
                {createFamilyMutation.isPending || updateFamilyMutation.isPending ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    در حال ذخیره...
                  </>
                ) : editingFamily ? 'ذخیره تغییرات' : 'افزودن'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default FamilyManagementPage;
