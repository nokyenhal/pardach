import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
  Avatar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  MarkEmailRead as MarkReadIcon,
  Delete as DeleteIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  Send as TestIcon,
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
  Schedule as PendingIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi, Notification, UserPreference } from '../services/api/notifications';
import { MainLayout } from '../app/layout/MainLayout';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`notification-tabpanel-${index}`}
      aria-labelledby={`notification-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const getEventIcon = (event: string) => {
  switch (event) {
    case 'order.created':
      return <SuccessIcon color="success" />;
    case 'order.paid':
      return <SuccessIcon color="success" />;
    case 'order.status':
      return <PendingIcon color="warning" />;
    case 'order.assigned':
      return <SuccessIcon color="info" />;
    case 'order.design_uploaded':
      return <SuccessIcon color="primary" />;
    case 'order.customer_approval':
      return <PendingIcon color="warning" />;
    case 'order.ready_to_print':
      return <SuccessIcon color="success" />;
    case 'order.printed':
      return <SuccessIcon color="success" />;
    case 'order.delivered':
      return <SuccessIcon color="success" />;
    case 'setdesign.review':
      return <PendingIcon color="warning" />;
    case 'setdesign.done':
      return <SuccessIcon color="success" />;
    case 'workorder.created':
      return <SuccessIcon color="info" />;
    case 'task.status':
      return <PendingIcon color="warning" />;
    default:
      return <NotificationsIcon />;
  }
};

const getEventColor = (event: string) => {
  switch (event) {
    case 'order.created':
    case 'order.paid':
    case 'order.ready_to_print':
    case 'order.printed':
    case 'order.delivered':
    case 'setdesign.done':
      return 'success';
    case 'order.status':
    case 'order.customer_approval':
    case 'setdesign.review':
    case 'task.status':
      return 'warning';
    case 'order.assigned':
    case 'order.design_uploaded':
    case 'workorder.created':
      return 'info';
    default:
      return 'default';
  }
};

const EVENT_OPTIONS = [
  { value: '', label: 'همه رویدادها' },
  { value: 'order.created', label: 'سفارش جدید' },
  { value: 'order.paid', label: 'پرداخت سفارش' },
  { value: 'order.status', label: 'تغییر وضعیت سفارش' },
  { value: 'order.assigned', label: 'اختصاص سفارش' },
  { value: 'order.design_uploaded', label: 'آپلود طراحی' },
  { value: 'order.customer_approval', label: 'تأیید مشتری' },
  { value: 'order.ready_to_print', label: 'آماده چاپ' },
  { value: 'order.printed', label: 'چاپ شده' },
  { value: 'order.delivered', label: 'تحویل داده شده' },
  { value: 'setdesign.review', label: 'بررسی ست‌بندی' },
  { value: 'setdesign.done', label: 'تکمیل ست‌بندی' },
  { value: 'workorder.created', label: 'سفارش کار جدید' },
  { value: 'task.status', label: 'تغییر وضعیت کار' },
];

const NotificationCenterPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    event: '',
    is_read: '',
    search: '',
  });
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch notifications
  const { data: notificationsData, isLoading, error } = useQuery({
    queryKey: ['notifications', filters],
    queryFn: () => notificationsApi.getNotifications({
      event: filters.event || undefined,
      is_read: filters.is_read ? filters.is_read === 'true' : undefined,
      search: filters.search || undefined,
    }),
  });

  // Fetch user preferences
  const { data: preferencesData } = useQuery({
    queryKey: ['notifications', 'preferences'],
    queryFn: async () => {
      try {
        const response = await notificationsApi.getPreferences();
        // Handle both response.data and direct response
        const data = (response as any)?.data || response;
        return data;
      } catch (error: any) {
        // If preference doesn't exist, return default
        if (error?.response?.status === 404) {
          return {
            channels: ['inapp'],
            webhook_url: '',
            muted_events: []
          };
        }
        throw error;
      }
    },
  });
  
  const preferences = preferencesData ? { data: preferencesData } : null;

  // Mutations
  const markAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: notificationsApi.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: notificationsApi.updatePreferences,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', 'preferences'] });
    },
  });

  const sendTestNotificationMutation = useMutation({
    mutationFn: notificationsApi.sendTestNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    const readStatuses = ['', 'false', 'true'];
    setFilters(prev => ({ ...prev, is_read: readStatuses[newValue] }));
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleDeleteNotification = (notificationId: string) => {
    deleteNotificationMutation.mutate(notificationId);
  };

  const handleSendTestNotification = () => {
    sendTestNotificationMutation.mutate({
      user: 'me',
      event: 'test',
      channels: ['inapp'],
      title: 'تست اعلان',
      message: 'این یک اعلان تست است',
    });
  };

  const notifications = notificationsData?.data?.results || [];
  const totalCount = notificationsData?.data?.count || 0;
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            مرکز اعلان‌ها
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<TestIcon />}
              onClick={handleSendTestNotification}
              disabled={sendTestNotificationMutation.isPending}
            >
              ارسال تست
            </Button>
            <Button
              variant="outlined"
              startIcon={<SettingsIcon />}
              onClick={() => setSettingsDialogOpen(true)}
            >
              تنظیمات
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => queryClient.invalidateQueries({ queryKey: ['notifications'] })}
            >
              بروزرسانی
            </Button>
          </Box>
        </Box>

        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {totalCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  کل اعلان‌ها
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main">
                  {unreadCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  خوانده نشده
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {totalCount - unreadCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  خوانده شده
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="جستجو"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>رویداد</InputLabel>
                  <Select
                    value={filters.event}
                    onChange={(e) => handleFilterChange('event', e.target.value)}
                    label="رویداد"
                  >
                    {EVENT_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<FilterIcon />}
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['notifications'] })}
                  >
                    اعمال فیلتر
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setFilters({ event: '', is_read: '', search: '' })}
                  >
                    پاک کردن
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange}>
              <Tab label="همه" />
              <Tab label="خوانده نشده" />
              <Tab label="خوانده شده" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error">
                خطا در بارگذاری اعلان‌ها
              </Alert>
            ) : notifications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <NotificationsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  هیچ اعلانی یافت نشد
                </Typography>
              </Box>
            ) : (
              <List>
                {notifications.map((notification) => (
                  <ListItem
                    key={notification.id}
                    button
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      backgroundColor: notification.is_read ? 'transparent' : 'action.hover',
                      borderRadius: 1,
                      mb: 1,
                      '&:hover': {
                        backgroundColor: 'action.selected',
                      },
                    }}
                  >
                    <ListItemIcon>
                      <Avatar
                        sx={{
                          bgcolor: `${getEventColor(notification.event)}.main`,
                          width: 40,
                          height: 40,
                        }}
                      >
                        {getEventIcon(notification.event)}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: notification.is_read ? 'normal' : 'bold',
                              flex: 1,
                            }}
                          >
                            {notification.title || notification.event_display}
                          </Typography>
                          <Chip
                            label={notification.event_display}
                            size="small"
                            color={getEventColor(notification.event) as any}
                            variant="outlined"
                          />
                          {!notification.is_read && (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: 'primary.main',
                              }}
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5 }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {notification.time_ago}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteNotification(notification.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </TabPanel>

          {[1, 2].map((index) => (
            <TabPanel key={index} value={tabValue} index={index}>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : error ? (
                <Alert severity="error">
                  خطا در بارگذاری اعلان‌ها
                </Alert>
              ) : (
                <List>
                  {notifications.map((notification) => (
                    <ListItem
                      key={notification.id}
                      button
                      onClick={() => handleNotificationClick(notification)}
                      sx={{
                        backgroundColor: notification.is_read ? 'transparent' : 'action.hover',
                        borderRadius: 1,
                        mb: 1,
                        '&:hover': {
                          backgroundColor: 'action.selected',
                        },
                      }}
                    >
                      <ListItemIcon>
                        <Avatar
                          sx={{
                            bgcolor: `${getEventColor(notification.event)}.main`,
                            width: 40,
                            height: 40,
                          }}
                        >
                          {getEventIcon(notification.event)}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontWeight: notification.is_read ? 'normal' : 'bold',
                                flex: 1,
                              }}
                            >
                              {notification.title || notification.event_display}
                            </Typography>
                            <Chip
                              label={notification.event_display}
                              size="small"
                              color={getEventColor(notification.event) as any}
                              variant="outlined"
                            />
                            {!notification.is_read && (
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  bgcolor: 'primary.main',
                                }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 0.5 }}
                            >
                              {notification.message}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {notification.time_ago}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteNotification(notification.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </TabPanel>
          ))}
        </Card>

        {/* Settings Dialog */}
        <Dialog
          open={settingsDialogOpen}
          onClose={() => setSettingsDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            تنظیمات اعلان‌ها
          </DialogTitle>
          <DialogContent>
            {preferences && preferences.data && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  کانال‌های دریافت اعلان
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences.data.channels?.includes('inapp') || false}
                      onChange={(e) => {
                        const currentChannels = preferences.data.channels || [];
                        const newChannels = e.target.checked
                          ? [...currentChannels, 'inapp']
                          : currentChannels.filter(c => c !== 'inapp');
                        updatePreferencesMutation.mutate({ channels: newChannels });
                      }}
                    />
                  }
                  label="اعلان‌های درون‌سیستمی"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences.data.channels?.includes('sms') || false}
                      onChange={(e) => {
                        const currentChannels = preferences.data.channels || [];
                        const newChannels = e.target.checked
                          ? [...currentChannels, 'sms']
                          : currentChannels.filter(c => c !== 'sms');
                        updatePreferencesMutation.mutate({ channels: newChannels });
                      }}
                    />
                  }
                  label="پیامک"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences.data.channels?.includes('push') || false}
                      onChange={(e) => {
                        const currentChannels = preferences.data.channels || [];
                        const newChannels = e.target.checked
                          ? [...currentChannels, 'push']
                          : currentChannels.filter(c => c !== 'push');
                        updatePreferencesMutation.mutate({ channels: newChannels });
                      }}
                    />
                  }
                  label="Push Notification"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences.data.channels?.includes('messenger') || false}
                      onChange={(e) => {
                        const currentChannels = preferences.data.channels || [];
                        const newChannels = e.target.checked
                          ? [...currentChannels, 'messenger']
                          : currentChannels.filter(c => c !== 'messenger');
                        updatePreferencesMutation.mutate({ channels: newChannels });
                      }}
                    />
                  }
                  label="پیام‌رسان"
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSettingsDialogOpen(false)}>
              بستن
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default NotificationCenterPage;
