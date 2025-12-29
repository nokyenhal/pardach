import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Avatar,
  Divider,
  Chip,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Security as SecurityIcon,
  Straighten as StraightenIcon,
  Home as HomeIcon,
  Image as ImageIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../../services/api/auth';
import { useAuth } from '../hooks/useAuth';
import { User, Role, Business } from '../../../shared/types/auth.types';
import { SavedSizesSection } from '../../profile/components/SavedSizesSection';
import { AddressesSection } from '../../profile/components/AddressesSection';
import { MyDesignsSection } from '../../profile/components/MyDesignsSection';
import { SettingsSection } from '../../profile/components/SettingsSection';

interface ProfileFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

interface ChangePasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const profileSchema = yup.object({
  username: yup
    .string()
    .required('نام کاربری الزامی است')
    .min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد'),
  email: yup
    .string()
    .email('ایمیل معتبر نیست')
    .required('ایمیل الزامی است'),
  first_name: yup
    .string()
    .required('نام الزامی است'),
  last_name: yup
    .string()
    .required('نام خانوادگی الزامی است'),
  phone: yup
    .string()
    .matches(/^09\d{9}$/, 'شماره تلفن معتبر نیست'),
});

const passwordSchema = yup.object({
  currentPassword: yup
    .string()
    .required('رمز عبور فعلی الزامی است'),
  newPassword: yup
    .string()
    .required('رمز عبور جدید الزامی است')
    .min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'رمز عبور و تأیید آن باید یکسان باشند')
    .required('تأیید رمز عبور الزامی است'),
});

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
    reset: resetProfile,
    setValue: setProfileValue,
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema) as any,
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<ChangePasswordFormData>({
    resolver: yupResolver(passwordSchema) as any,
  });

  // Fetch user profile
  const { data: profileResponse, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await authApi.getProfile();
      return (response as any)?.data || response;
    },
  });

  const profile = profileResponse as any;

  // Initialize form with user data
  useEffect(() => {
    if (profile) {
      setProfileValue('username', profile.username || '');
      setProfileValue('email', profile.email || '');
      setProfileValue('first_name', profile.first_name || '');
      setProfileValue('last_name', profile.last_name || '');
      setProfileValue('phone', profile.phone || '');
    }
  }, [profile, setProfileValue]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: ProfileFormData) => authApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setSuccess('پروفایل با موفقیت به‌روزرسانی شد');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در به‌روزرسانی پروفایل');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordFormData) => {
      const { confirmPassword, ...passwordData } = data;
      return authApi.changePassword({
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });
    },
    onSuccess: () => {
      setSuccess('رمز عبور با موفقیت تغییر کرد');
      resetPassword();
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (error: any) => {
      setError(error.response?.data?.message || 'خطا در تغییر رمز عبور');
    },
  });

  const onSubmitProfile = (data: ProfileFormData) => {
    setError(null);
    updateProfileMutation.mutate(data);
  };

  const onSubmitPassword = (data: ChangePasswordFormData) => {
    setError(null);
    changePasswordMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const currentUser = profile || user;

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        پروفایل کاربر
      </Typography>

      <Card>
        <CardContent>
          {/* User Info Header */}
          <Box display="flex" alignItems="center" gap={3} mb={3}>
            <Avatar sx={{ width: 80, height: 80 }}>
              <PersonIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Box>
              <Typography variant="h5">
                {currentUser?.first_name} {currentUser?.last_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                @{(currentUser as any)?.username || ''}
              </Typography>
              <Box display="flex" gap={1} mt={1}>
                <Chip
                  label={(currentUser as any)?.role?.display_name || (currentUser as any)?.role || (currentUser as any)?.current_role?.display_name || 'بدون نقش'}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={(currentUser as any)?.is_active ? 'فعال' : 'غیرفعال'}
                  size="small"
                  color={(currentUser as any)?.is_active ? 'success' : 'error'}
                />
              </Box>
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} variant="scrollable" scrollButtons="auto">
              <Tab icon={<PersonIcon />} label="اطلاعات شخصی" />
              <Tab icon={<SecurityIcon />} label="امنیت" />
              <Tab icon={<StraightenIcon />} label="اندازه‌های ذخیره" />
              <Tab icon={<HomeIcon />} label="آدرس‌ها" />
              <Tab icon={<ImageIcon />} label="طرح‌های من" />
              <Tab icon={<SettingsIcon />} label="تنظیمات" />
            </Tabs>
          </Box>

          {/* Error/Success Messages */}
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {success}
            </Alert>
          )}

          {/* Profile Tab */}
          {activeTab === 0 && (
            <Box component="form" onSubmit={handleSubmitProfile(onSubmitProfile as any)} sx={{ mt: 3 }}>
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                  {...registerProfile('username')}
                  fullWidth
                  label="نام کاربری"
                  error={!!profileErrors.username}
                  helperText={profileErrors.username?.message}
                />

                <TextField
                  {...registerProfile('email')}
                  fullWidth
                  label="ایمیل"
                  type="email"
                  error={!!profileErrors.email}
                  helperText={profileErrors.email?.message}
                />

                <Box display="flex" gap={2}>
                  <TextField
                    {...registerProfile('first_name')}
                    fullWidth
                    label="نام"
                    error={!!profileErrors.first_name}
                    helperText={profileErrors.first_name?.message}
                  />
                  <TextField
                    {...registerProfile('last_name')}
                    fullWidth
                    label="نام خانوادگی"
                    error={!!profileErrors.last_name}
                    helperText={profileErrors.last_name?.message}
                  />
                </Box>

                <TextField
                  {...registerProfile('phone')}
                  fullWidth
                  label="شماره تلفن"
                  error={!!profileErrors.phone}
                  helperText={profileErrors.phone?.message}
                />
              </Box>

              <Box display="flex" justifyContent="flex-end" mt={3}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={updateProfileMutation.isPending}
                  startIcon={updateProfileMutation.isPending && <CircularProgress size={20} />}
                >
                  {updateProfileMutation.isPending ? 'در حال به‌روزرسانی...' : 'به‌روزرسانی پروفایل'}
                </Button>
              </Box>
            </Box>
          )}

          {/* Security Tab */}
          {activeTab === 1 && (
            <Box component="form" onSubmit={handleSubmitPassword(onSubmitPassword as any)} sx={{ mt: 3 }}>
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                  {...registerPassword('currentPassword')}
                  fullWidth
                  label="رمز عبور فعلی"
                  type="password"
                  error={!!passwordErrors.currentPassword}
                  helperText={passwordErrors.currentPassword?.message}
                />

                <TextField
                  {...registerPassword('newPassword')}
                  fullWidth
                  label="رمز عبور جدید"
                  type="password"
                  error={!!passwordErrors.newPassword}
                  helperText={passwordErrors.newPassword?.message}
                />

                <TextField
                  {...registerPassword('confirmPassword')}
                  fullWidth
                  label="تأیید رمز عبور جدید"
                  type="password"
                  error={!!passwordErrors.confirmPassword}
                  helperText={passwordErrors.confirmPassword?.message}
                />
              </Box>

              <Box display="flex" justifyContent="flex-end" mt={3}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={changePasswordMutation.isPending}
                  startIcon={changePasswordMutation.isPending && <CircularProgress size={20} />}
                >
                  {changePasswordMutation.isPending ? 'در حال تغییر...' : 'تغییر رمز عبور'}
                </Button>
              </Box>
            </Box>
          )}

          {/* Saved Sizes Tab */}
          {activeTab === 2 && (
            <Box sx={{ mt: 3 }}>
              <SavedSizesSection
                sizes={(currentUser as any)?.saved_sizes || []}
                onSave={async (size) => {
                  // TODO: Implement API call
                  console.log('Save size:', size);
                }}
                onUpdate={async (id, size) => {
                  // TODO: Implement API call
                  console.log('Update size:', id, size);
                }}
                onDelete={async (id) => {
                  // TODO: Implement API call
                  console.log('Delete size:', id);
                }}
                onSetDefault={async (id) => {
                  // TODO: Implement API call
                  console.log('Set default size:', id);
                }}
              />
            </Box>
          )}

          {/* Addresses Tab */}
          {activeTab === 3 && (
            <Box sx={{ mt: 3 }}>
              <AddressesSection
                addresses={(currentUser as any)?.addresses || []}
                onSave={async (address) => {
                  // TODO: Implement API call
                  console.log('Save address:', address);
                }}
                onUpdate={async (id, address) => {
                  // TODO: Implement API call
                  console.log('Update address:', id, address);
                }}
                onDelete={async (id) => {
                  // TODO: Implement API call
                  console.log('Delete address:', id);
                }}
                onSetDefault={async (id) => {
                  // TODO: Implement API call
                  console.log('Set default address:', id);
                }}
              />
            </Box>
          )}

          {/* My Designs Tab */}
          {activeTab === 4 && (
            <Box sx={{ mt: 3 }}>
              <MyDesignsSection
                designs={(currentUser as any)?.designs || []}
                isLoading={false}
                onUpload={async (file) => {
                  // TODO: Implement API call
                  console.log('Upload design:', file);
                }}
                onDelete={async (id) => {
                  // TODO: Implement API call
                  console.log('Delete design:', id);
                }}
                onDownload={async (id) => {
                  // TODO: Implement API call
                  console.log('Download design:', id);
                }}
                onView={async (id) => {
                  // TODO: Implement API call
                  console.log('View design:', id);
                }}
              />
            </Box>
          )}

          {/* Settings Tab */}
          {activeTab === 5 && (
            <Box sx={{ mt: 3 }}>
              <SettingsSection
                notifications={(currentUser as any)?.notification_settings || { email: true, sms: false, push: true }}
                language={(currentUser as any)?.language || 'fa'}
                direction={(currentUser as any)?.direction || 'rtl'}
                onUpdateNotifications={async (settings) => {
                  // TODO: Implement API call
                  console.log('Update notifications:', settings);
                }}
                onUpdateLanguage={async (lang) => {
                  // TODO: Implement API call
                  console.log('Update language:', lang);
                }}
                onUpdateDirection={async (dir) => {
                  // TODO: Implement API call
                  console.log('Update direction:', dir);
                }}
              />
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfilePage;
