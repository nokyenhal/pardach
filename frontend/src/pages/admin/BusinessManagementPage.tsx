import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  CircularProgress,
  Alert,
  Pagination,
  Grid,
  InputAdornment,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Business as BusinessIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../services/api/auth';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { MainLayout } from '../../app/layout/MainLayout';

const businessSchema = yup.object({
  name: yup.string().required('نام کسب‌وکار الزامی است'),
  code: yup.string().required('کد کسب‌وکار الزامی است'),
  description: yup.string().optional(),
  address: yup.string().optional(),
  phone: yup.string().optional(),
  email: yup.string().email('ایمیل معتبر نیست').optional(),
  is_active: yup.boolean().default(true),
});

type BusinessFormData = yup.InferType<typeof businessSchema>;

const BusinessManagementPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [businessDialogOpen, setBusinessDialogOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);

  const queryClient = useQueryClient();

  // Fetch data
  const { data: businesses = [], isLoading, error } = useQuery({
    queryKey: ['businesses', page, search],
    queryFn: () => authApi.getBusinesses(),
  });

  // Mutations
  const createBusinessMutation = useMutation({
    mutationFn: authApi.createBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] });
      setBusinessDialogOpen(false);
    },
  });

  const updateBusinessMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => authApi.updateBusiness(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] });
      setBusinessDialogOpen(false);
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: authApi.deleteBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] });
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BusinessFormData>({
    resolver: yupResolver(businessSchema),
    defaultValues: {
      name: '',
      code: '',
      description: '',
      address: '',
      phone: '',
      email: '',
      is_active: true,
    },
  });

  const handleAddBusiness = () => {
    setEditingBusiness(null);
    reset();
    setBusinessDialogOpen(true);
  };

  const handleEditBusiness = (business: any) => {
    setEditingBusiness(business);
    reset({
      name: business.name,
      code: business.code,
      description: business.description || '',
      address: business.address || '',
      phone: business.phone || '',
      email: business.email || '',
      is_active: business.is_active,
    });
    setBusinessDialogOpen(true);
  };

  const handleDeleteBusiness = (business: any) => {
    if (window.confirm(`آیا مطمئن هستید که می‌خواهید کسب‌وکار ${business.name} را حذف کنید؟`)) {
      deleteBusinessMutation.mutate(business.id);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, business: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedBusiness(business);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedBusiness(null);
  };

  const onSubmit = async (data: BusinessFormData) => {
    try {
      if (editingBusiness) {
        await updateBusinessMutation.mutateAsync({
          id: editingBusiness.id,
          ...data,
        });
      } else {
        await createBusinessMutation.mutateAsync(data as any);
      }
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleCloseDialog = () => {
    setBusinessDialogOpen(false);
    setEditingBusiness(null);
    reset();
  };

  const filteredBusinesses = (businesses as any[])?.filter((business: any) =>
    business.name.toLowerCase().includes(search.toLowerCase()) ||
    business.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ProtectedRoute requiredRole="admin">
      <MainLayout>
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" component="h1">
              مدیریت کسب‌وکارها
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddBusiness}
            >
              افزودن کسب‌وکار
            </Button>
          </Box>

          {/* Search */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    placeholder="جستجو در کسب‌وکارها..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Button
                    variant="outlined"
                    startIcon={<SearchIcon />}
                    onClick={() => setSearch('')}
                  >
                    پاک کردن جستجو
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Businesses Table */}
          <Card>
            <CardContent>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : error ? (
              <Alert severity="error">خطا در بارگذاری کسب‌وکارها</Alert>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>کسب‌وکار</TableCell>
                        <TableCell>کد</TableCell>
                        <TableCell>توضیحات</TableCell>
                        <TableCell>تماس</TableCell>
                        <TableCell>وضعیت</TableCell>
                        <TableCell>عملیات</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredBusinesses.map((business: any) => (
                        <TableRow key={business.id}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <BusinessIcon sx={{ mr: 2, color: 'primary.main' }} />
                              <Box>
                                <Typography variant="body2" fontWeight="medium">
                                  {business.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {business.address}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={business.code}
                              color="secondary"
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" noWrap>
                              {business.description || 'بدون توضیحات'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box>
                              {business.phone && (
                                <Typography variant="body2">
                                  📞 {business.phone}
                                </Typography>
                              )}
                              {business.email && (
                                <Typography variant="body2">
                                  ✉️ {business.email}
                                </Typography>
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={business.is_active ? 'فعال' : 'غیرفعال'}
                              color={business.is_active ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton
                              onClick={(e) => handleMenuOpen(e, business)}
                              size="small"
                            >
                              <MoreIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>

          {/* Business Dialog */}
          <Dialog open={businessDialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
            <DialogTitle>
              {editingBusiness ? 'ویرایش کسب‌وکار' : 'افزودن کسب‌وکار جدید'}
            </DialogTitle>
            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="name"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="نام کسب‌وکار"
                          fullWidth
                          error={!!errors.name}
                          helperText={errors.name?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="code"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="کد کسب‌وکار"
                          fullWidth
                          error={!!errors.code}
                          helperText={errors.code?.message}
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
                          label="توضیحات"
                          fullWidth
                          multiline
                          rows={3}
                          error={!!errors.description}
                          helperText={errors.description?.message}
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
                          label="آدرس"
                          fullWidth
                          multiline
                          rows={2}
                          error={!!errors.address}
                          helperText={errors.address?.message}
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
                          label="شماره تلفن"
                          fullWidth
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
                          label="ایمیل"
                          type="email"
                          fullWidth
                          error={!!errors.email}
                          helperText={errors.email?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Controller
                      name="is_active"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.value}
                              onChange={field.onChange}
                            />
                          }
                          label="فعال"
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleCloseDialog}>انصراف</Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={createBusinessMutation.isPending || updateBusinessMutation.isPending}
                  startIcon={(createBusinessMutation.isPending || updateBusinessMutation.isPending) && <CircularProgress size={20} />}
                >
                  {createBusinessMutation.isPending || updateBusinessMutation.isPending
                    ? 'در حال ذخیره...'
                    : editingBusiness
                    ? 'به‌روزرسانی'
                    : 'ایجاد'}
                </Button>
              </DialogActions>
            </form>
          </Dialog>

          {/* Actions Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => handleEditBusiness(selectedBusiness)}>
              <EditIcon sx={{ mr: 1 }} />
              ویرایش
            </MenuItem>
            <MenuItem onClick={() => handleDeleteBusiness(selectedBusiness)}>
              <DeleteIcon sx={{ mr: 1 }} />
              حذف
            </MenuItem>
          </Menu>
        </Box>
      </MainLayout>
    </ProtectedRoute>
  );
};

export default BusinessManagementPage;
