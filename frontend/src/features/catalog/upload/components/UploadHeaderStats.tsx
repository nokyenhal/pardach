import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { Warning as WarningIcon } from '@mui/icons-material';

interface UploadHeaderStatsProps {
  total: number;
  applied: number;
  untyped: number;
  selected: number;
}

export const UploadHeaderStats: React.FC<UploadHeaderStatsProps> = ({
  total,
  applied,
  untyped,
  selected,
}) => {
  return (
    <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap', alignItems: 'center' }}>
      <Typography variant="caption" color="text.secondary">
        کل فایل‌ها: <strong>{total}</strong>
      </Typography>
      <Typography variant="caption" color="text.secondary">
        ثبت‌شده: <strong style={{ color: '#4caf50' }}>{applied}</strong>
      </Typography>
      {untyped > 0 && (
        <Chip
          icon={<WarningIcon />}
          label={`بدون نوع: ${untyped}`}
          color="warning"
          size="small"
        />
      )}
      {selected > 0 && (
        <Typography variant="caption" color="primary">
          انتخاب شده: <strong>{selected}</strong>
        </Typography>
      )}
    </Box>
  );
};

