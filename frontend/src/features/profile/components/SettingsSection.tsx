import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControlLabel,
  Switch,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Divider,
  Alert,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Language as LanguageIcon,
  TextFields as TextFieldsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface SettingsSectionProps {
  notifications?: {
    email?: boolean;
    sms?: boolean;
    push?: boolean;
  };
  language?: 'fa' | 'en';
  direction?: 'rtl' | 'ltr';
  onUpdateNotifications?: (settings: any) => Promise<void>;
  onUpdateLanguage?: (lang: 'fa' | 'en') => Promise<void>;
  onUpdateDirection?: (dir: 'rtl' | 'ltr') => Promise<void>;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  notifications = { email: true, sms: false, push: true },
  language = 'fa',
  direction = 'rtl',
  onUpdateNotifications,
  onUpdateLanguage,
  onUpdateDirection,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [notificationsSettings, setNotificationsSettings] = useState(notifications);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [selectedDirection, setSelectedDirection] = useState(direction);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleNotificationChange = async (key: keyof typeof notifications, value: boolean) => {
    const newSettings = { ...notificationsSettings, [key]: value };
    setNotificationsSettings(newSettings);
    try {
      await onUpdateNotifications?.(newSettings);
      setMessage({ type: 'success', text: 'تنظیمات اعلان‌ها به‌روزرسانی شد' });
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در به‌روزرسانی تنظیمات' });
      setNotificationsSettings(notificationsSettings);
    }
  };

  const handleLanguageChange = async (lang: 'fa' | 'en') => {
    setSelectedLanguage(lang);
    try {
      await onUpdateLanguage?.(lang);
      setMessage({ type: 'success', text: 'زبان تغییر کرد' });
      // Reload page to apply language change
      window.location.reload();
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در تغییر زبان' });
      setSelectedLanguage(selectedLanguage);
    }
  };

  const handleDirectionChange = async (dir: 'rtl' | 'ltr') => {
    setSelectedDirection(dir);
    try {
      await onUpdateDirection?.(dir);
      setMessage({ type: 'success', text: 'جهت متن تغییر کرد' });
      // Apply direction change
      document.documentElement.dir = dir;
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در تغییر جهت' });
      setSelectedDirection(selectedDirection);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید خارج شوید؟')) {
      await logout();
      navigate('/auth');
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          تنظیمات
        </Typography>

        {message && (
          <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        )}

        {/* Notifications */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <NotificationsIcon sx={{ mr: 1 }} />
            <Typography variant="subtitle1" fontWeight="bold">
              اعلان‌ها
            </Typography>
          </Box>
          <FormControlLabel
            control={
              <Switch
                checked={notificationsSettings.email || false}
                onChange={(e) => handleNotificationChange('email', e.target.checked)}
              />
            }
            label="اعلان‌های ایمیل"
          />
          <Box sx={{ mt: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={notificationsSettings.sms || false}
                  onChange={(e) => handleNotificationChange('sms', e.target.checked)}
                />
              }
              label="اعلان‌های پیامک"
            />
          </Box>
          <Box sx={{ mt: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={notificationsSettings.push || false}
                  onChange={(e) => handleNotificationChange('push', e.target.checked)}
                />
              }
              label="اعلان‌های پوش (Push)"
            />
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Language */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <LanguageIcon sx={{ mr: 1 }} />
            <Typography variant="subtitle1" fontWeight="bold">
              زبان
            </Typography>
          </Box>
          <FormControl fullWidth>
            <InputLabel>زبان رابط کاربری</InputLabel>
            <Select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value as 'fa' | 'en')}
              label="زبان رابط کاربری"
            >
              <MenuItem value="fa">فارسی</MenuItem>
              <MenuItem value="en">English</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Text Direction */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <TextFieldsIcon sx={{ mr: 1 }} />
            <Typography variant="subtitle1" fontWeight="bold">
              جهت متن
            </Typography>
          </Box>
          <FormControl fullWidth>
            <InputLabel>جهت نمایش متن</InputLabel>
            <Select
              value={selectedDirection}
              onChange={(e) => handleDirectionChange(e.target.value as 'rtl' | 'ltr')}
              label="جهت نمایش متن"
            >
              <MenuItem value="rtl">راست به چپ (RTL)</MenuItem>
              <MenuItem value="ltr">چپ به راست (LTR)</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Logout */}
        <Box>
          <Button
            variant="outlined"
            color="error"
            fullWidth
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            خروج از حساب کاربری
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

