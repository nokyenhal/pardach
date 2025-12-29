import React from 'react';
import { Box, Typography } from '@mui/material';
import { MainLayout } from '../../../app/layout/MainLayout';

const DesignUploadPreviewPage: React.FC = () => {
  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          آپلود و پیش‌نمایش طراحی
        </Typography>
        <Typography variant="body1" color="text.secondary">
          این صفحه در حال توسعه است.
        </Typography>
      </Box>
    </MainLayout>
  );
};

export default DesignUploadPreviewPage;
