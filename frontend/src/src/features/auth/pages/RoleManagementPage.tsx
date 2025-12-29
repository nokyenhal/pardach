import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
  Tooltip,
  Checkbox,
  FormGroup,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../../services/api/auth';
import { Role } from '../../../shared/types/auth.types';

interface CreateRoleFormData {
  name: string;
  display_name: string;
  description?: string;
  is_active: boolean;
  can_create_orders: boolean;
  can_assign_set_designers: boolean;
  can_approve_set_designs: boolean;
  can_manage_templates: boolean;
  can_view_all_orders: boolean;
  can_manage_users: boolean;
}

const schema = yup.object({
  name: yup
    .string()
    .required('نام نقش الزامی است')
    .matches(/^[a-z_]+$/, 'نام نقش فقط می‌تواند شامل حروف کوچک و خط تیره باشد'),
  display_name: yup
    .string()
    .required('نام نمایشی الزامی است'),
  description: yup.string(),
  is_active: yup.boolean(),
  can_create_orders: yup.boolean(),
  can_assign_set_designers: yup.boolean(),
  can_approve_set_designs: yup.boolean(),
  can_manage_templates: yup.boolean(),
  can_view_all_orders: yup.boolean(),
  can_manage_users: yup.boolean(),
});

const RoleManagementPage = () => {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);

  const queryClient = useQueryClient();

  // Fetch roles
  const { data: rolesResponse, isLoading, error } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const response = await authApi.getRoles();
      return (response as any)?.data || response;
    },
  });

  const roles = Array.isArray(rolesResponse) ? rolesResponse : [];

  // Delete role mutation
  const deleteRoleMutation = useMutation({
    mutationFn: (roleId: string) => authApi.deleteRole(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setDeleteDialogOpen(false);
      setRoleToDelete(null);
    },
  });

  const handleCreateRole = () => {
    setCreateDialogOpen(true);
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setEditDialogOpen(true);
  };

  const handleDeleteRole = (role: Role) => {
    setRoleToDelete(role);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (roleToDelete) {
      deleteRoleMutation.mutate(roleToDelete.id);
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'success' : 'error';
  };

  const getStatusText = (isActive: boolean) => {
    return isActive ? 'فعال' : 'غیرفعال';
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>در حال بارگذاری...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        خطا در بارگذاری نقش‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          مدیریت نقش‌ها
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateRole}
        >
          افزودن نقش
        </Button>
      </Box>

      {/* Roles Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام نقش</TableCell>
                <TableCell>نام نمایشی</TableCell>
                <TableCell>توضیحات</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>مجوزها</TableCell>
                <TableCell>تاریخ ایجاد</TableCell>
                <TableCell align="center">عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {roles?.map((role: Role) => (
                <TableRow key={role.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={2}>
                      <SecurityIcon color="primary" />
                      <Typography variant="subtitle2">
                        {role.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{role.display_name}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {role.description || 'بدون توضیح'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusText(role.is_active)}
                      size="small"
                      color={getStatusColor(role.is_active)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {role.can_create_orders && (
                        <Chip label="ایجاد سفارش" size="small" variant="outlined" />
                      )}
                      {role.can_assign_set_designers && (
                        <Chip label="تخصیص ست‌بند" size="small" variant="outlined" />
                      )}
                      {role.can_approve_set_designs && (
                        <Chip label="تأیید ست‌بندی" size="small" variant="outlined" />
                      )}
                      {role.can_manage_templates && (
                        <Chip label="مدیریت قالب‌ها" size="small" variant="outlined" />
                      )}
                      {role.can_view_all_orders && (
                        <Chip label="مشاهده همه سفارش‌ها" size="small" variant="outlined" />
                      )}
                      {role.can_manage_users && (
                        <Chip label="مدیریت کاربران" size="small" variant="outlined" />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {new Date(role.created_at).toLocaleDateString('fa-IR')}
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" gap={1}>
                      <Tooltip title="ویرایش">
                        <IconButton
                          size="small"
                          onClick={() => handleEditRole(role)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="حذف">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteRole(role)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Create Role Dialog */}
      <CreateRoleDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />

      {/* Edit Role Dialog */}
      {selectedRole && (
        <EditRoleDialog
          open={editDialogOpen}
          onClose={() => {
            setEditDialogOpen(false);
            setSelectedRole(null);
          }}
          role={selectedRole}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>تأیید حذف نقش</DialogTitle>
        <DialogContent>
          <Typography>
            آیا از حذف نقش "{roleToDelete?.display_name}" اطمینان دارید؟
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>انصراف</Button>
          <Button
            onClick={confirmDelete}
            color="error"
            disabled={deleteRoleMutation.isPending}
          >
            {deleteRoleMutation.isPending ? 'در حال حذف...' : 'حذف'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RoleManagementPage;

// Create Role Dialog Component
const CreateRoleDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateRoleFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      is_active: true,
      can_create_orders: false,
      can_assign_set_designers: false,
      can_approve_set_designs: false,
      can_manage_templates: false,
      can_view_all_orders: false,
      can_manage_users: false,
    },
  });

  const createRoleMutation = useMutation({
    mutationFn: (data: CreateRoleFormData) => authApi.createRole(data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      reset();
      setError(null);
      onClose();
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در ایجاد نقش');
    },
  });

  const onSubmit = (data: CreateRoleFormData) => {
    setError(null);
    createRoleMutation.mutate(data);
  };

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit(onSubmit as any)}>
        <DialogTitle>افزودن نقش جدید</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
            <TextField
              {...register('name')}
              fullWidth
              label="نام نقش (انگلیسی)"
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            <TextField
              {...register('display_name')}
              fullWidth
              label="نام نمایشی"
              error={!!errors.display_name}
              helperText={errors.display_name?.message}
            />

            <TextField
              {...register('description')}
              fullWidth
              label="توضیحات"
              multiline
              rows={3}
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <Divider />

            <Typography variant="h6" gutterBottom>
              مجوزها
            </Typography>

            <FormGroup>
              <FormControlLabel
                control={<Switch {...register('can_create_orders')} />}
                label="می‌تواند سفارش ایجاد کند"
              />
              <FormControlLabel
                control={<Switch {...register('can_assign_set_designers')} />}
                label="می‌تواند ست‌بند تخصیص دهد"
              />
              <FormControlLabel
                control={<Switch {...register('can_approve_set_designs')} />}
                label="می‌تواند ست‌بندی تأیید کند"
              />
              <FormControlLabel
                control={<Switch {...register('can_manage_templates')} />}
                label="می‌تواند قالب‌ها را مدیریت کند"
              />
              <FormControlLabel
                control={<Switch {...register('can_view_all_orders')} />}
                label="می‌تواند همه سفارش‌ها را ببیند"
              />
              <FormControlLabel
                control={<Switch {...register('can_manage_users')} />}
                label="می‌تواند کاربران را مدیریت کند"
              />
            </FormGroup>

            <FormControlLabel
              control={<Switch {...register('is_active')} />}
              label="نقش فعال"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={createRoleMutation.isPending}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={createRoleMutation.isPending}
          >
            {createRoleMutation.isPending ? 'در حال ایجاد...' : 'ایجاد نقش'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

// Edit Role Dialog Component
const EditRoleDialog = ({ open, onClose, role }: { open: boolean; onClose: () => void; role: Role }) => {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreateRoleFormData>({
    resolver: yupResolver(schema) as any,
  });

  // Initialize form with role data
  useEffect(() => {
    if (role) {
      setValue('name', role.name);
      setValue('display_name', role.display_name);
      setValue('description', role.description || '');
      setValue('is_active', role.is_active);
      setValue('can_create_orders', role.can_create_orders);
      setValue('can_assign_set_designers', role.can_assign_set_designers);
      setValue('can_approve_set_designs', role.can_approve_set_designs);
      setValue('can_manage_templates', role.can_manage_templates);
      setValue('can_view_all_orders', role.can_view_all_orders);
      setValue('can_manage_users', role.can_manage_users);
    }
  }, [role, setValue]);

  const updateRoleMutation = useMutation({
    mutationFn: (data: CreateRoleFormData) => authApi.updateRole(role.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setError(null);
      onClose();
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در به‌روزرسانی نقش');
    },
  });

  const onSubmit = (data: CreateRoleFormData) => {
    setError(null);
    updateRoleMutation.mutate(data);
  };

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit(onSubmit as any)}>
        <DialogTitle>ویرایش نقش: {role.display_name}</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
            <TextField
              {...register('name')}
              fullWidth
              label="نام نقش (انگلیسی)"
              error={!!errors.name}
              helperText={errors.name?.message}
              disabled
            />

            <TextField
              {...register('display_name')}
              fullWidth
              label="نام نمایشی"
              error={!!errors.display_name}
              helperText={errors.display_name?.message}
            />

            <TextField
              {...register('description')}
              fullWidth
              label="توضیحات"
              multiline
              rows={3}
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <Divider />

            <Typography variant="h6" gutterBottom>
              مجوزها
            </Typography>

            <FormGroup>
              <FormControlLabel
                control={<Switch {...register('can_create_orders')} />}
                label="می‌تواند سفارش ایجاد کند"
              />
              <FormControlLabel
                control={<Switch {...register('can_assign_set_designers')} />}
                label="می‌تواند ست‌بند تخصیص دهد"
              />
              <FormControlLabel
                control={<Switch {...register('can_approve_set_designs')} />}
                label="می‌تواند ست‌بندی تأیید کند"
              />
              <FormControlLabel
                control={<Switch {...register('can_manage_templates')} />}
                label="می‌تواند قالب‌ها را مدیریت کند"
              />
              <FormControlLabel
                control={<Switch {...register('can_view_all_orders')} />}
                label="می‌تواند همه سفارش‌ها را ببیند"
              />
              <FormControlLabel
                control={<Switch {...register('can_manage_users')} />}
                label="می‌تواند کاربران را مدیریت کند"
              />
            </FormGroup>

            <FormControlLabel
              control={<Switch {...register('is_active')} />}
              label="نقش فعال"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={updateRoleMutation.isPending}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={updateRoleMutation.isPending}
          >
            {updateRoleMutation.isPending ? 'در حال به‌روزرسانی...' : 'به‌روزرسانی نقش'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
