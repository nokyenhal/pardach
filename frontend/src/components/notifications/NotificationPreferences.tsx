import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  FormControl,
  FormLabel,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  Grid,
} from '@mui/material';
import {
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Science as TestIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../../services/api/notifications';

const CHANNELS = [
  { value: 'inapp', label: 'درون‌سیستمی', description: 'اعلان‌ها در پنل کاربری' },
  { value: 'sms', label: 'پیامک', description: 'ارسال پیامک به شماره تلفن' },
  { value: 'push', label: 'Push Notification', description: 'اعلان‌های موبایل' },
  { value: 'messenger', label: 'پیام‌رسان', description: 'تلگرام، واتساپ و...' },
  { value: 'webhook', label: 'Webhook', description: 'ارسال به URL سفارشی' },
];

const EVENTS = [
  { value: 'order.created', label: 'سفارش جدید', description: 'هنگام ثبت سفارش جدید' },
  { value: 'order.assigned', label: 'اختصاص سفارش', description: 'هنگام اختصاص سفارش به طراح' },
  { value: 'order.design_uploaded', label: 'آپلود طرح', description: 'هنگام آپلود طرح نهایی' },
  { value: 'order.customer_approval', label: 'تأیید مشتری', description: 'هنگام تأیید یا رد طرح' },
  { value: 'order.ready_to_print', label: 'آماده چاپ', description: 'هنگام آماده شدن برای چاپ' },
  { value: 'order.printed', label: 'چاپ شده', description: 'هنگام تکمیل چاپ' },
  { value: 'order.delivered', label: 'تحویل شده', description: 'هنگام تحویل سفارش' },
  { value: 'workorder.created', label: 'کار جدید', description: 'هنگام ایجاد کار جدید در کارگاه' },
  { value: 'task.status', label: 'تغییر وضعیت کار', description: 'هنگام تغییر وضعیت وظایف' },
];

export const NotificationPreferences: React.FC = () => {
  const [channels, setChannels] = useState<string[]>(['inapp']);
  const [mutedEvents, setMutedEvents] = useState<string[]>([]);
  const [webhookUrl, setWebhookUrl] = useState('');
  const queryClient = useQueryClient();

  // Fetch preferences
  const { data: preferencesData, isLoading, error } = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: async () => {
      const response = await notificationsApi.getPreferences();
      return response.data;
    },
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: notificationsApi.updatePreferences,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
    },
  });

  // Test notification mutation
  const testNotificationMutation = useMutation({
    mutationFn: notificationsApi.sendTestNotification,
  });

  useEffect(() => {
    if (preferencesData) {
      setChannels(preferencesData.channels || ['inapp']);
      setMutedEvents(preferencesData.muted_events || []);
      setWebhookUrl(preferencesData.webhook_url || '');
    }
  }, [preferencesData]);

  const handleChannelChange = (channel: string) => {
    setChannels(prev => 
      prev.includes(channel) 
        ? prev.filter(c => c !== channel)
        : [...prev, channel]
    );
  };

  const handleEventChange = (event: string) => {
    setMutedEvents(prev => 
      prev.includes(event) 
        ? prev.filter(e => e !== event)
        : [...prev, event]
    );
  };

  const handleSave = () => {
    updatePreferencesMutation.mutate({
      channels,
      muted_events: mutedEvents,
      webhook_url: webhookUrl,
    });
  };

  const handleTestNotification = () => {
    testNotificationMutation.mutate({
      user: 'me',
      event: 'test',
      channels: channels.length > 0 ? channels : ['inapp'],
      title: 'تست اعلان',
      message: 'این یک اعلان تست است تا از صحت تنظیمات اطمینان حاصل کنید.',
    });
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        خطا در بارگذاری تنظیمات: {(error as any)?.message || 'خطای ناشناخته'}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        تنظیمات اعلان‌ها
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="کانال‌های ارسال" />
            <CardContent>
              <FormControl component="fieldset">
                <FormGroup>
                  {CHANNELS.map((channel) => (
                    <FormControlLabel
                      key={channel.value}
                      control={
                        <Checkbox
                          checked={channels.includes(channel.value)}
                          onChange={() => handleChannelChange(channel.value)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {channel.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {channel.description}
                          </Typography>
                        </Box>
                      }
                    />
                  ))}
                </FormGroup>
              </FormControl>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="رویدادهای خاموش" />
            <CardContent>
              <FormControl component="fieldset">
                <FormGroup>
                  {EVENTS.map((event) => (
                    <FormControlLabel
                      key={event.value}
                      control={
                        <Checkbox
                          checked={mutedEvents.includes(event.value)}
                          onChange={() => handleEventChange(event.value)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {event.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {event.description}
                          </Typography>
                        </Box>
                      }
                    />
                  ))}
                </FormGroup>
              </FormControl>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="تنظیمات پیشرفته" />
            <CardContent>
              <TextField
                fullWidth
                label="Webhook URL"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://example.com/webhook"
                helperText="برای دریافت اعلان‌ها در سیستم خارجی"
                sx={{ mb: 2 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="تست اعلان" />
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Button
                  variant="outlined"
                  startIcon={<TestIcon />}
                  onClick={handleTestNotification}
                  disabled={testNotificationMutation.isPending}
                >
                  ارسال اعلان تست
                </Button>
                {testNotificationMutation.isSuccess && (
                  <Chip label="اعلان تست ارسال شد" color="success" />
                )}
                {testNotificationMutation.isError && (
                  <Chip label="خطا در ارسال اعلان تست" color="error" />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => queryClient.invalidateQueries({ queryKey: ['notification-preferences'] })}
            >
              بازنشانی
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={updatePreferencesMutation.isPending}
            >
              {updatePreferencesMutation.isPending ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
