import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const DesignDetailPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        جزئیات طرح
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Typography>
          جزئیات طرح در حال توسعه...
        </Typography>
      </Paper>
    </Box>
  );
};

export default DesignDetailPage;
