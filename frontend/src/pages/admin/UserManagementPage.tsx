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
  FormControl,
  InputLabel,
  Select,
  Chip,
  Avatar,
  CircularProgress,
  Alert,
  Pagination,
  Grid,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../services/api/auth';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { MainLayout } from '../../app/layout/MainLayout';

const userSchema = yup.object({
  username: yup.string().required('نام کاربری الزامی است'),
  email: yup.string().email('ایمیل معتبر نیست').required('ایمیل الزامی است'),
  password: yup.string().min(8, 'رمز عبور باید حداقل 8 کاراکتر باشد').required('رمز عبور الزامی است'),
  first_name: yup.string().optional(),
  last_name: yup.string().optional(),
  phone: yup.string().optional(),
  role: yup.string().required('انتخاب نقش الزامی است'),
  business: yup.string().optional(),
});

type UserFormData = yup.InferType<typeof userSchema>;

const UserManagementPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [businessFilter, setBusinessFilter] = useState('');
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const queryClient = useQueryClient();

  // Fetch data
  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ['users', page, search, roleFilter, businessFilter],
    queryFn: () => authApi.getUsers({
      page,
      search: search || undefined,
      role: roleFilter || undefined,
      business: businessFilter || undefined,
    }),
  });

  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const response = await authApi.getRoles();
      return response.data;
    },
  });

  const { data: businessesData } = useQuery({
    queryKey: ['businesses'],
    queryFn: async () => {
      const response = await authApi.getBusinesses();
      return response.data;
    },
  });

  const roles = rolesData || [];
  const businesses = businessesData || [];

  // Mutations
  const createUserMutation = useMutation({
    mutationFn: authApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setUserDialogOpen(false);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => authApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setUserDialogOpen(false);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: authApi.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const assignRoleMutation = useMutation({
    mutationFn: ({ id, roleId, businessId }: { id: string; roleId: string; businessId?: string }) => authApi.assignRole(id, roleId, businessId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: yupResolver(userSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      phone: '',
      role: '',
      business: '',
    },
  });

  const handleAddUser = () => {
    setEditingUser(null);
    reset();
    setUserDialogOpen(true);
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    reset({
      username: user.username,
      email: user.email,
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
      role: user.current_role?.id || '',
      business: user.business?.id || '',
    });
    setUserDialogOpen(true);
  };

  const handleDeleteUser = (user: any) => {
    if (window.confirm(`آیا مطمئن هستید که می‌خواهید کاربر ${user.username} را حذف کنید؟`)) {
      deleteUserMutation.mutate(user.id);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, user: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleAssignRole = (roleId: string) => {
    if (selectedUser) {
      assignRoleMutation.mutate({ id: selectedUser.id, roleId });
    }
    handleMenuClose();
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      if (editingUser) {
        const { password, ...updateData } = data;
        await updateUserMutation.mutateAsync({
          id: editingUser.id,
          ...updateData,
        });
      } else {
        await createUserMutation.mutateAsync(data as any);
      }
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleCloseDialog = () => {
    setUserDialogOpen(false);
    setEditingUser(null);
    reset();
  };

  const users = usersData?.data?.results || [];
  const totalPages = Math.ceil((usersData?.data?.count || 0) / 10);

  return (
    <ProtectedRoute requiredRole="admin">
      <MainLayout>
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" component="h1">
              مدیریت کاربران
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddUser}
            >
              افزودن کاربر
            </Button>
          </Box>

          {/* Filters */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    placeholder="جستجو در کاربران..."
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
                <Grid item xs={12} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel>نقش</InputLabel>
                    <Select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                    >
                      <MenuItem value="">همه نقش‌ها</MenuItem>
                      {(roles as any[])?.map((role: any) => (
                        <MenuItem key={role.id} value={role.id}>
                          {role.display_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel>کسب‌وکار</InputLabel>
                    <Select
                      value={businessFilter}
                      onChange={(e) => setBusinessFilter(e.target.value)}
                    >
                      <MenuItem value="">همه کسب‌وکارها</MenuItem>
                      {(businesses as any[])?.map((business: any) => (
                        <MenuItem key={business.id} value={business.id}>
                          {business.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={2}>
                  <Button
                    variant="outlined"
                    startIcon={<FilterIcon />}
                    fullWidth
                    onClick={() => {
                      setSearch('');
                      setRoleFilter('');
                      setBusinessFilter('');
                    }}
                  >
                    پاک کردن
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card>
            <CardContent>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : error ? (
                <Alert severity="error">
                  خطا در بارگذاری کاربران: {(error as any)?.message || 'خطای ناشناخته'}
                </Alert>
              ) : (
                <>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>کاربر</TableCell>
                          <TableCell>ایمیل</TableCell>
                          <TableCell>نقش</TableCell>
                          <TableCell>کسب‌وکار</TableCell>
                          <TableCell>وضعیت</TableCell>
                          <TableCell>عملیات</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {users.map((user: any) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar sx={{ mr: 2 }}>
                                  {user.first_name?.[0] || user.username[0]}
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" fontWeight="medium">
                                    {user.first_name && user.last_name
                                      ? `${user.first_name} ${user.last_name}`
                                      : user.username}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    @{user.username}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box>
                                <Typography variant="body2">{user.email}</Typography>
                                {user.phone && (
                                  <Typography variant="caption" color="text.secondary">
                                    {user.phone}
                                  </Typography>
                                )}
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={user.current_role?.display_name}
                                color="primary"
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              {user.business ? (
                                <Chip
                                  label={user.business.name}
                                  color="secondary"
                                  size="small"
                                />
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  بدون کسب‌وکار
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Box>
                                <Chip
                                  label={user.is_verified ? 'تایید شده' : 'در انتظار تایید'}
                                  color={user.is_verified ? 'success' : 'warning'}
                                  size="small"
                                />
                                <Typography variant="caption" display="block">
                                  ایمیل: {user.email_verified ? 'تایید شده' : 'تایید نشده'}
                                </Typography>
                                <Typography variant="caption" display="block">
                                  تلفن: {user.phone_verified ? 'تایید شده' : 'تایید نشده'}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <IconButton
                                onClick={(e) => handleMenuOpen(e, user)}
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

                  {totalPages > 1 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                      <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(_, newPage) => setPage(newPage)}
                        color="primary"
                      />
                    </Box>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* User Dialog */}
          <Dialog open={userDialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
            <DialogTitle>
              {editingUser ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
            </DialogTitle>
            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="username"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="نام کاربری"
                          fullWidth
                          error={!!errors.username}
                          helperText={errors.username?.message}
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
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="first_name"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="نام"
                          fullWidth
                          error={!!errors.first_name}
                          helperText={errors.first_name?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="last_name"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="نام خانوادگی"
                          fullWidth
                          error={!!errors.last_name}
                          helperText={errors.last_name?.message}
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
                  {!editingUser && (
                    <Grid item xs={12} sm={6}>
                      <Controller
                        name="password"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="رمز عبور"
                            type="password"
                            fullWidth
                            error={!!errors.password}
                            helperText={errors.password?.message}
                          />
                        )}
                      />
                    </Grid>
                  )}
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="role"
                      control={control}
                      render={({ field }) => (
                        <FormControl fullWidth error={!!errors.role}>
                          <InputLabel>نقش</InputLabel>
                          <Select {...field} value={field.value || ''}>
                            {roles.map((role) => (
                              <MenuItem key={role.id} value={role.id}>
                                {role.display_name}
                              </MenuItem>
                            ))}
                          </Select>
                          {errors.role && (
                            <Typography variant="caption" color="error">
                              {errors.role.message}
                            </Typography>
                          )}
                        </FormControl>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="business"
                      control={control}
                      render={({ field }) => (
                        <FormControl fullWidth>
                          <InputLabel>کسب‌وکار</InputLabel>
                          <Select {...field}>
                            <MenuItem value="">بدون کسب‌وکار</MenuItem>
                            {businesses.map((business) => (
                              <MenuItem key={business.id} value={business.id}>
                                {business.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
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
                  disabled={createUserMutation.isPending || updateUserMutation.isPending}
                  startIcon={(createUserMutation.isPending || updateUserMutation.isPending) && <CircularProgress size={20} />}
                >
                  {createUserMutation.isPending || updateUserMutation.isPending
                    ? 'در حال ذخیره...'
                    : editingUser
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
            <MenuItem onClick={() => handleEditUser(selectedUser)}>
              <EditIcon sx={{ mr: 1 }} />
              ویرایش
            </MenuItem>
            <MenuItem onClick={() => handleDeleteUser(selectedUser)}>
              <DeleteIcon sx={{ mr: 1 }} />
              حذف
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Typography variant="body2" color="text.secondary">
                تغییر نقش:
              </Typography>
            </MenuItem>
            {roles.map((role) => (
              <MenuItem
                key={role.id}
                onClick={() => handleAssignRole(role.id)}
                disabled={selectedUser?.current_role?.id === role.id}
              >
                {role.display_name}
              </MenuItem>
            ))}
          </Menu>
        </Box>
      </MainLayout>
    </ProtectedRoute>
  );
};

export default UserManagementPage;
