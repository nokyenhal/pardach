import React from 'react';
import { Grid, Box, Typography } from '@mui/material';
import { UploadItem } from '../types';
import { FileCard } from './FileCard';

interface FileGridProps {
  cols: 2 | 3 | 4;
  items: UploadItem[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onRemove?: (id: string) => void;
}

export const FileGrid: React.FC<FileGridProps> = ({
  cols,
  items,
  selected,
  onToggleSelect,
  onRemove,
}) => {
  if (items.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          border: '2px dashed #e0e0e0',
          borderRadius: 2,
        }}
      >
        <Typography variant="body1" color="text.secondary">
          هیچ فایلی نمایش داده نمی‌شود
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {items.map((item) => (
        <Grid item xs={12} sm={cols >= 4 ? 6 : 12} md={12 / cols} key={item.clientId}>
          <FileCard
            item={item}
            selected={selected.has(item.clientId)}
            onToggleSelect={onToggleSelect}
            onRemove={onRemove}
          />
        </Grid>
      ))}
    </Grid>
  );
};

