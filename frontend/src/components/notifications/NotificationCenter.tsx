import React, { useState } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Typography,
  IconButton,
  Badge,
  Divider,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Close as CloseIcon,
  MarkEmailRead as MarkReadIcon,
  Delete as DeleteIcon,
  MoreVert as MoreIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../../services/api/notifications';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  open,
  onClose,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedNotification, setSelectedNotification] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Fetch notifications
  const { data: notificationsData, isLoading, error, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await notificationsApi.getNotifications({ page_size: 50 });
      return response.data;
    },
    refetchInterval: open ? 30000 : false, // Refetch every 30 seconds when open (کاهش تعداد درخواست‌ها)
    staleTime: 15000, // Consider data stale after 15 seconds
    cacheTime: 300000, // Keep in cache for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => {
      // فقط invalidate queries مربوط به notifications را invalidate کن
      queryClient.invalidateQueries({ queryKey: ['notifications'], exact: true });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'], exact: true });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });

  // Delete notification mutation
  const deleteNotificationMutation = useMutation({
    mutationFn: notificationsApi.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'], exact: true });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
      setAnchorEl(null);
      setSelectedNotification(null);
    },
  });

  const notifications = notificationsData?.results || [];
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkAsRead = (id: string) => {
    markAsReadMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleDelete = (id: string) => {
    deleteNotificationMutation.mutate(id);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, notificationId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedNotification(notificationId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedNotification(null);
  };

  const getEventColor = (event: string) => {
    switch (event) {
      case 'order.created':
        return 'success';
      case 'order.assigned':
        return 'info';
      case 'order.design_uploaded':
        return 'warning';
      case 'order.customer_approval':
        return 'success';
      case 'order.ready_to_print':
        return 'info';
      case 'order.printed':
        return 'success';
      case 'order.delivered':
        return 'success';
      case 'order.status':
        return 'info';
      case 'setdesign.review':
        return 'warning';
      case 'setdesign.done':
        return 'success';
      case 'workorder.created':
        return 'info';
      case 'task.status':
        return 'info';
      default:
        return 'default';
    }
  };

  const getEventLabel = (event: string) => {
    switch (event) {
      case 'order.created':
        return 'سفارش جدید';
      case 'order.assigned':
        return 'اختصاص سفارش';
      case 'order.design_uploaded':
        return 'آپلود طرح';
      case 'order.customer_approval':
        return 'تأیید مشتری';
      case 'order.ready_to_print':
        return 'آماده چاپ';
      case 'order.printed':
        return 'چاپ شده';
      case 'order.delivered':
        return 'تحویل شده';
      case 'order.status':
        return 'تغییر وضعیت سفارش';
      case 'setdesign.review':
        return 'بررسی ست‌بندی';
      case 'setdesign.done':
        return 'تکمیل ست‌بندی';
      case 'workorder.created':
        return 'سفارش کار جدید';
      case 'task.status':
        return 'تغییر وضعیت کار';
      default:
        return event;
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 400,
          maxWidth: '90vw',
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" component="h2">
            اعلان‌ها
            {unreadCount > 0 && (
              <Badge badgeContent={unreadCount} color="error" sx={{ ml: 1 }}>
                <NotificationsIcon />
              </Badge>
            )}
          </Typography>
          <Box>
            <IconButton onClick={() => refetch()} size="small">
              <RefreshIcon />
            </IconButton>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {unreadCount > 0 && (
          <Box sx={{ mb: 2 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<MarkReadIcon />}
              onClick={handleMarkAllAsRead}
              disabled={markAllAsReadMutation.isPending}
            >
              همه را خوانده شده علامت‌گذاری کن
            </Button>
          </Box>
        )}

        <Divider sx={{ mb: 2 }} />

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">
            خطا در بارگذاری اعلان‌ها: {(error as any)?.message || 'خطای ناشناخته'}
          </Alert>
        ) : notifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 3 }}>
            <NotificationsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              هیچ اعلانی وجود ندارد
            </Typography>
          </Box>
        ) : (
          <List>
            {notifications.map((notification) => (
              <ListItem
                key={notification.id}
                sx={{
                  bgcolor: notification.is_read ? 'transparent' : 'action.hover',
                  borderRadius: 1,
                  mb: 1,
                }}
              >
                <ListItemButton
                  onClick={() => !notification.is_read && handleMarkAsRead(notification.id)}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start' }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={getEventLabel(notification.event)}
                        color={getEventColor(notification.event) as any}
                        size="small"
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
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMenuClick(e, notification.id);
                      }}
                    >
                      <MoreIcon />
                    </IconButton>
                  </Box>

                  <ListItemText
                    primary={
                      <Typography variant="subtitle2" fontWeight={notification.is_read ? 'normal' : 'bold'}>
                        {notification.title}
                      </Typography>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {notification.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDistanceToNow(new Date(notification.created_at), {
                            addSuffix: true,
                            locale: faIR,
                          })}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              if (selectedNotification) {
                handleMarkAsRead(selectedNotification);
              }
              handleMenuClose();
            }}
            disabled={markAsReadMutation.isPending}
          >
            <ListItemIcon>
              <MarkReadIcon fontSize="small" />
            </ListItemIcon>
            خوانده شده
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (selectedNotification) {
                handleDelete(selectedNotification);
              }
              handleMenuClose();
            }}
            disabled={deleteNotificationMutation.isPending}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            حذف
          </MenuItem>
        </Menu>
      </Box>
    </Drawer>
  );
};
