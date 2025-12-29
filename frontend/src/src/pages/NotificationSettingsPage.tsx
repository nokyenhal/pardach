import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import { NotificationPreferences } from '../components/notifications/NotificationPreferences';

const NotificationSettingsPage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          تنظیمات اعلان‌ها
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          تنظیمات مربوط به دریافت اعلان‌ها و اطلاع‌رسانی‌ها را در اینجا مدیریت کنید.
        </Typography>
        
        <NotificationPreferences />
      </Box>
    </Container>
  );
};

export default NotificationSettingsPage;
