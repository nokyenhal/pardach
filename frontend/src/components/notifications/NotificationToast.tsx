import React, { useEffect, useState } from 'react';
import {
  Snackbar,
  Alert,
  AlertTitle,
  Box,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Close as CloseIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../../services/api/notifications';

interface NotificationToastProps {
  onNotificationClick?: (notification: any) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  onNotificationClick,
}) => {
  const [open, setOpen] = useState(false);
  const [currentNotification, setCurrentNotification] = useState<any>(null);
  const [lastNotificationId, setLastNotificationId] = useState<string | null>(null);

  // Fetch recent notifications
  const { data: notificationsData } = useQuery({
    queryKey: ['notifications', 'recent'],
    queryFn: async () => {
      const response = await notificationsApi.getRecent(5);
      return response.data;
    },
    refetchInterval: 30000, // Check every 30 seconds (کاهش تعداد درخواست‌ها)
    staleTime: 15000, // Consider data stale after 15 seconds
    cacheTime: 300000, // Keep in cache for 5 minutes
  });

  const notifications = Array.isArray(notificationsData) ? notificationsData : [];

  useEffect(() => {
    if (notifications && notifications.length > 0) {
      const latestNotification = notifications[0];
      
      // Only show toast for new notifications
      if (latestNotification?.id && latestNotification.id !== lastNotificationId && !latestNotification.is_read) {
        setCurrentNotification(latestNotification);
        setLastNotificationId(latestNotification.id);
        setOpen(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notifications.length, lastNotificationId]); // فقط زمانی که تعداد notifications تغییر کند

  const handleClose = () => {
    setOpen(false);
  };

  const handleClick = () => {
    if (currentNotification && onNotificationClick) {
      onNotificationClick(currentNotification);
    }
    setOpen(false);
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
      default:
        return 'info';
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
      default:
        return event;
    }
  };

  if (!currentNotification) return null;

  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{ mt: 8 }}
    >
      <Alert
        severity={getEventColor(currentNotification.event) as any}
        onClose={handleClose}
        onClick={handleClick}
        sx={{ 
          cursor: 'pointer',
          minWidth: 300,
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      >
        <AlertTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <NotificationsIcon fontSize="small" />
            <Chip
              label={getEventLabel(currentNotification.event)}
              size="small"
              color={getEventColor(currentNotification.event) as any}
            />
          </Box>
        </AlertTitle>
        
        <Typography variant="body2" fontWeight="medium" sx={{ mb: 0.5 }}>
          {currentNotification.title}
        </Typography>
        
        <Typography variant="body2" color="text.secondary">
          {currentNotification.message}
        </Typography>
        
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {currentNotification.time_ago}
        </Typography>
      </Alert>
    </Snackbar>
  );
};
