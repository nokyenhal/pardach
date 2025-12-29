import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  IconButton,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Notifications as NotificationIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@mui/material';

// Mock notifications API - replace with actual API call
const fetchNotifications = async () => {
  // This should be replaced with actual API call
  // For now, return mock data
  return {
    results: [
      {
        id: '1',
        type: 'order_status',
        title: 'سفارش شما آماده است',
        message: 'سفارش #1234 آماده دریافت است',
        created_at: new Date().toISOString(),
        read: false,
      },
      {
        id: '2',
        type: 'payment',
        title: 'پرداخت موفق',
        message: 'پرداخت سفارش #1234 با موفقیت انجام شد',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        read: false,
      },
      {
        id: '3',
        type: 'order_update',
        title: 'به‌روزرسانی سفارش',
        message: 'سفارش #1234 در حال طراحی است',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        read: true,
      },
    ],
    count: 3,
  };
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'order_status':
    case 'order_update':
      return <InfoIcon />;
    case 'payment':
      return <CheckIcon />;
    case 'warning':
      return <WarningIcon />;
    case 'error':
      return <ErrorIcon />;
    default:
      return <NotificationIcon />;
  }
};

const getNotificationColor = (type: string): 'primary' | 'success' | 'warning' | 'error' | 'default' => {
  switch (type) {
    case 'order_status':
    case 'order_update':
      return 'primary';
    case 'payment':
      return 'success';
    case 'warning':
      return 'warning';
    case 'error':
      return 'error';
    default:
      return 'default';
  }
};

export const NotificationsSection: React.FC = () => {
  const navigate = useNavigate();

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications', 'recent'],
    queryFn: fetchNotifications,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const notifications = notificationsData?.results || [];
  const unreadCount = notifications.filter((n: any) => !n.read).length;

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              پیام‌ها و اعلان‌ها
            </Typography>
            <Skeleton variant="circular" width={24} height={24} />
          </Box>
          <List>
            {[1, 2, 3].map((i) => (
              <ListItem key={i}>
                <ListItemAvatar>
                  <Skeleton variant="circular" width={40} height={40} />
                </ListItemAvatar>
                <ListItemText
                  primary={<Skeleton variant="text" width="60%" />}
                  secondary={<Skeleton variant="text" width="40%" />}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" fontWeight="bold">
            پیام‌ها و اعلان‌ها
          </Typography>
          {unreadCount > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="primary" fontWeight="bold">
                {unreadCount} پیام خوانده نشده
              </Typography>
              <Button
                size="small"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/notifications')}
              >
                همه
              </Button>
            </Box>
          )}
        </Box>

        {notifications.length === 0 ? (
          <Alert severity="info">
            پیام یا اعلانی وجود ندارد
          </Alert>
        ) : (
          <List>
            {notifications.slice(0, 3).map((notification: any) => (
              <ListItem
                key={notification.id}
                sx={{
                  bgcolor: notification.read ? 'transparent' : 'action.selected',
                  borderRadius: 1,
                  mb: 1,
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: 'action.hover',
                  },
                }}
                onClick={() => {
                  // Navigate to order detail or notification detail
                  if (notification.type?.includes('order')) {
                    const orderId = notification.message.match(/#(\d+)/)?.[1];
                    if (orderId) {
                      navigate(`/orders/${orderId}`);
                    }
                  }
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: `${getNotificationColor(notification.type)}.light`,
                      color: `${getNotificationColor(notification.type)}.main`,
                    }}
                  >
                    {getNotificationIcon(notification.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body1" fontWeight={notification.read ? 'normal' : 'bold'}>
                        {notification.title}
                      </Typography>
                      {!notification.read && (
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
                    <Typography variant="body2" color="text.secondary">
                      {notification.message}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}

        {notifications.length > 3 && (
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Button
              variant="text"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/notifications')}
            >
              مشاهده همه ({notifications.length})
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

