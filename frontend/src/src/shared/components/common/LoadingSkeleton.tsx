import React from 'react';
import { Box, Skeleton, Grid } from '@mui/material';

interface LoadingSkeletonProps {
  variant?: 'text' | 'rectangular' | 'circular';
  width?: number | string;
  height?: number | string;
  count?: number;
  grid?: boolean;
  gridColumns?: number;
}

/**
 * کامپوننت Skeleton برای نمایش Loading state
 */
export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'rectangular',
  width = '100%',
  height = 200,
  count = 1,
  grid = false,
  gridColumns = 4,
}) => {
  if (grid) {
    return (
      <Grid container spacing={3}>
        {Array.from({ length: count }).map((_, index) => (
          <Grid item xs={12} sm={6} md={12 / gridColumns} key={index}>
            <Skeleton variant={variant} width={width} height={height} />
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Box>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton
          key={index}
          variant={variant}
          width={width}
          height={height}
          sx={{ mb: index < count - 1 ? 2 : 0 }}
        />
      ))}
    </Box>
  );
};

/**
 * Skeleton برای لیست طراحی‌ها
 */
export const DesignListSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
          <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
          <Skeleton variant="text" width="60%" height={24} sx={{ mt: 1 }} />
          <Skeleton variant="text" width="40%" height={20} />
        </Grid>
      ))}
    </Grid>
  );
};

/**
 * Skeleton برای جدول
 */
export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 4,
}) => {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} variant="text" width="100%" height={40} />
        ))}
      </Box>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Box key={rowIndex} sx={{ display: 'flex', gap: 2, mb: 1 }}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} variant="text" width="100%" height={32} />
          ))}
        </Box>
      ))}
    </Box>
  );
};

/**
 * Skeleton برای کارت
 */
export const CardSkeleton: React.FC = () => {
  return (
    <Box>
      <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
      <Skeleton variant="text" width="80%" height={24} sx={{ mt: 2 }} />
      <Skeleton variant="text" width="60%" height={20} sx={{ mt: 1 }} />
      <Skeleton variant="text" width="40%" height={20} />
    </Box>
  );
};

