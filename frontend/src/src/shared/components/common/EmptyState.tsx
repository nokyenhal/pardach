import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import {
  Inbox as InboxIcon,
  SearchOff as SearchOffIcon,
  ErrorOutline as ErrorIcon,
} from '@mui/icons-material';

interface EmptyStateProps {
  type?: 'empty' | 'no-results' | 'error';
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

/**
 * کامپوننت برای نمایش حالت خالی
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'empty',
  title,
  message,
  actionLabel,
  onAction,
  icon,
}) => {
  const getDefaultContent = () => {
    switch (type) {
      case 'no-results':
        return {
          icon: <SearchOffIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />,
          title: title || 'نتیجه‌ای یافت نشد',
          message: message || 'هیچ موردی با فیلترهای انتخابی شما یافت نشد.',
        };
      case 'error':
        return {
          icon: <ErrorIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />,
          title: title || 'خطا در بارگذاری',
          message: message || 'متأسفانه خطایی در بارگذاری داده‌ها رخ داده است.',
        };
      default:
        return {
          icon: <InboxIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />,
          title: title || 'هیچ موردی وجود ندارد',
          message: message || 'هنوز موردی اضافه نشده است.',
        };
    }
  };

  const content = getDefaultContent();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px',
        p: 4,
        textAlign: 'center',
      }}
    >
      {icon || content.icon}
      <Typography variant="h6" gutterBottom>
        {content.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400 }}>
        {content.message}
      </Typography>
      {onAction && actionLabel && (
        <Button variant="contained" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
};

