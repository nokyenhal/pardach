import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Chip,
  Alert,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Security as SecurityIcon,
  VpnKey as VpnKeyIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '../../services/api/auth';

const profileSchema = yup.object({
  first_name: yup.string().optional(),
  last_name: yup.string().optional(),
  email: yup.string().email('ایمیل معتبر نیست').required('ایمیل الزامی است'),
  phone: yup.string().optional(),
});

const passwordSchema = yup.object({
  current_password: yup.string().required('رمز عبور فعلی الزامی است'),
  new_password: yup.string().min(8, 'رمز عبور جدید باید حداقل 8 کاراکتر باشد').required('رمز عبور جدید الزامی است'),
  confirm_password: yup.string().oneOf([yup.ref('new_password')], 'رمز عبورها مطابقت ندارند').required('تأیید رمز عبور الزامی است'),
});

type ProfileFormData = yup.InferType<typeof profileSchema>;
interface PasswordFormData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export const UserProfile: React.FC = () => {
  const { user, updateProfile, changePassword, switchRole, isLoading } = useAuth();
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);

  // Fetch user roles
  const { data: userRolesData } = useQuery({
    queryKey: ['user-roles'],
    queryFn: async () => {
      const response = await authApi.getUserRoles();
      return response.data;
    },
    enabled: !!user,
  });
  
  const userRoles = userRolesData || [];

  const {
    control: profileControl,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const {
    control: passwordControl,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({
    resolver: yupResolver(passwordSchema) as any,
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  });

  const {
    control: roleControl,
    handleSubmit: handleRoleSubmit,
    formState: { errors: roleErrors },
  } = useForm({
    defaultValues: {
      role: user?.current_role?.id || '',
    },
  });

  // Update form when user changes
  React.useEffect(() => {
    if (user) {
      resetProfile({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user, resetProfile]);

  const handleProfileUpdate = async (data: ProfileFormData) => {
    try {
      await updateProfile(data);
      setProfileDialogOpen(false);
    } catch (error) {
      // Error is handled by the context
    }
  };

  const handlePasswordChange = async (data: PasswordFormData) => {
    try {
      const { confirm_password, ...passwordData } = data;
      await changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      } as any);
      setPasswordDialogOpen(false);
      resetPassword();
    } catch (error) {
      // Error is handled by the context
    }
  };

  const handleRoleSwitch = async (data: { role: string }) => {
    try {
      await switchRole(data.role);
      setRoleDialogOpen(false);
    } catch (error) {
      // Error is handled by the context
    }
  };

  const handleProfileDialogOpen = () => {
    setProfileDialogOpen(true);
  };

  const handleProfileDialogClose = () => {
    setProfileDialogOpen(false);
    resetProfile();
  };

  const handlePasswordDialogOpen = () => {
    setPasswordDialogOpen(true);
  };

  const handlePasswordDialogClose = () => {
    setPasswordDialogOpen(false);
    resetPassword();
  };

  const handleRoleDialogOpen = () => {
    setRoleDialogOpen(true);
  };

  const handleRoleDialogClose = () => {
    setRoleDialogOpen(false);
  };

  if (!user) {
    return null;
  }

  return (
    <Box>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Avatar
              src={user.avatar}
              sx={{ width: 80, height: 80, mr: 2 }}
            >
              {user.first_name?.[0] || user.username[0]}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h5" gutterBottom>
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : user.username}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                @{user.username}
              </Typography>
              <Chip
                label={user.current_role?.display_name}
                color="primary"
                size="small"
              />
            </Box>
            <Button
              startIcon={<EditIcon />}
              onClick={handleProfileDialogOpen}
              variant="outlined"
            >
              ویرایش پروفایل
            </Button>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                اطلاعات شخصی
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="نام"
                    secondary={user.first_name || 'تعریف نشده'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="نام خانوادگی"
                    secondary={user.last_name || 'تعریف نشده'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="ایمیل"
                    secondary={user.email}
                    secondaryTypographyProps={{
                      color: user.email_verified ? 'success.main' : 'warning.main',
                    }}
                  />
                  {user.email_verified ? (
                    <CheckCircleIcon color="success" />
                  ) : (
                    <CancelIcon color="warning" />
                  )}
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="شماره تلفن"
                    secondary={user.phone || 'تعریف نشده'}
                    secondaryTypographyProps={{
                      color: user.phone_verified ? 'success.main' : 'warning.main',
                    }}
                  />
                  {user.phone_verified ? (
                    <CheckCircleIcon color="success" />
                  ) : (
                    <CancelIcon color="warning" />
                  )}
                </ListItem>
              </List>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                اطلاعات سیستم
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <SecurityIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="نقش فعلی"
                    secondary={user.current_role?.display_name}
                  />
                </ListItem>
                {user.business && (
                  <ListItem>
                    <ListItemIcon>
                      <BusinessIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="کسب‌وکار"
                      secondary={user.business.name}
                    />
                  </ListItem>
                )}
                <ListItem>
                  <ListItemIcon>
                    <VpnKeyIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="وضعیت حساب"
                    secondary={user.is_verified ? 'تایید شده' : 'در انتظار تایید'}
                    secondaryTypographyProps={{
                      color: user.is_verified ? 'success.main' : 'warning.main',
                    }}
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              startIcon={<EditIcon />}
              onClick={handleProfileDialogOpen}
              variant="outlined"
            >
              ویرایش پروفایل
            </Button>
            <Button
              startIcon={<VpnKeyIcon />}
              onClick={handlePasswordDialogOpen}
              variant="outlined"
            >
              تغییر رمز عبور
            </Button>
            {userRoles.length > 1 && (
              <Button
                startIcon={<SecurityIcon />}
                onClick={handleRoleDialogOpen}
                variant="outlined"
              >
                تغییر نقش
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Profile Edit Dialog */}
      <Dialog open={profileDialogOpen} onClose={handleProfileDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>ویرایش پروفایل</DialogTitle>
        <form onSubmit={handleProfileSubmit(handleProfileUpdate)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="first_name"
                  control={profileControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="نام"
                      fullWidth
                      error={!!profileErrors.first_name}
                      helperText={profileErrors.first_name?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="last_name"
                  control={profileControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="نام خانوادگی"
                      fullWidth
                      error={!!profileErrors.last_name}
                      helperText={profileErrors.last_name?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="email"
                  control={profileControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="ایمیل"
                      type="email"
                      fullWidth
                      error={!!profileErrors.email}
                      helperText={profileErrors.email?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="phone"
                  control={profileControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="شماره تلفن"
                      fullWidth
                      error={!!profileErrors.phone}
                      helperText={profileErrors.phone?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleProfileDialogClose}>انصراف</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              startIcon={isLoading && <CircularProgress size={20} />}
            >
              {isLoading ? 'در حال ذخیره...' : 'ذخیره'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Password Change Dialog */}
      <Dialog open={passwordDialogOpen} onClose={handlePasswordDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>تغییر رمز عبور</DialogTitle>
        <form onSubmit={handlePasswordSubmit(handlePasswordChange)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Controller
                  name="current_password"
                  control={passwordControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="رمز عبور فعلی"
                      type="password"
                      fullWidth
                      error={!!passwordErrors.current_password}
                      helperText={passwordErrors.current_password?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="new_password"
                  control={passwordControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="رمز عبور جدید"
                      type="password"
                      fullWidth
                      error={!!passwordErrors.new_password}
                      helperText={passwordErrors.new_password?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="confirm_password"
                  control={passwordControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="تأیید رمز عبور جدید"
                      type="password"
                      fullWidth
                      error={!!passwordErrors.confirm_password}
                      helperText={passwordErrors.confirm_password?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handlePasswordDialogClose}>انصراف</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              startIcon={isLoading && <CircularProgress size={20} />}
            >
              {isLoading ? 'در حال تغییر...' : 'تغییر رمز عبور'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Role Switch Dialog */}
      <Dialog open={roleDialogOpen} onClose={handleRoleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>تغییر نقش</DialogTitle>
        <form onSubmit={handleRoleSubmit(handleRoleSwitch)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Controller
                  name="role"
                  control={roleControl}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!roleErrors.role}>
                      <InputLabel>نقش جدید</InputLabel>
                      <Select {...field} value={field.value || ''}>
                        {userRoles.map((role) => (
                          <MenuItem key={role.id} value={role.id}>
                            {role.display_name}
                          </MenuItem>
                        ))}
                      </Select>
                      {roleErrors.role && (
                        <Typography variant="caption" color="error">
                          {roleErrors.role.message}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleRoleDialogClose}>انصراف</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              startIcon={isLoading && <CircularProgress size={20} />}
            >
              {isLoading ? 'در حال تغییر...' : 'تغییر نقش'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};
