import React from 'react';
import {
  Card,
  CardContent,
  Checkbox,
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { UploadItem } from '../types';

interface FileCardProps {
  item: UploadItem;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onRemove?: (id: string) => void;
}

export const FileCard: React.FC<FileCardProps> = ({
  item,
  selected,
  onToggleSelect,
  onRemove,
}) => {
  const getStatusBadge = () => {
    switch (item.status) {
      case 'applied':
        return (
          <Chip
            icon={<CheckCircleIcon />}
            label="ثبت شد"
            color="success"
            size="small"
            sx={{ position: 'absolute', top: 8, left: 8 }}
          />
        );
      case 'error':
        return (
          <Chip
            icon={<ErrorIcon />}
            label="خطا"
            color="error"
            size="small"
            sx={{ position: 'absolute', top: 8, left: 8 }}
          />
        );
      case 'processing':
        return (
          <Chip
            label="در حال پردازش..."
            color="info"
            size="small"
            sx={{ position: 'absolute', top: 8, left: 8 }}
          />
        );
      default:
        return null;
    }
  };

  const getTypeBadge = () => {
    if (!item.typeKey) {
      return (
        <Chip
          label="بدون نوع"
          color="warning"
          size="small"
          sx={{ mt: 0.5 }}
        />
      );
    }
    const typeLabels: Record<string, string> = {
      flower: 'گل',
      half_flower: 'کپ گل',
      benook: 'بنک',
      tool: 'ابزار',
      tek: 'تک',
      darzi: 'درزی',
    };
    return (
      <Chip
        label={typeLabels[item.typeKey] || item.typeKey}
        color="primary"
        size="small"
        sx={{ mt: 0.5 }}
      />
    );
  };

  return (
    <Card
      sx={{
        cursor: 'pointer',
        border: selected ? '2px solid #667eea' : '1px solid #e0e0e0',
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
          boxShadow: 3,
          transform: 'translateY(-2px)',
          transition: 'all 0.2s ease-in-out',
        },
      }}
      onClick={() => onToggleSelect(item.clientId)}
    >
      {/* Checkbox */}
      <Checkbox
        checked={selected}
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 10,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSelect(item.clientId);
        }}
      />

      {/* Status Badge */}
      {getStatusBadge()}

      {/* Remove Button */}
      {onRemove && (
        <IconButton
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            zIndex: 10,
            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 1)' },
          }}
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.clientId);
          }}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      )}

      {/* SVG Preview */}
      <Box
        sx={{
          height: 180,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%)',
          backgroundSize: '20px 20px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {item.status === 'error' ? (
          <Box sx={{ textAlign: 'center', p: 2 }}>
            <ErrorIcon color="error" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="caption" color="error">
              {item.errorMessage || 'خطا در پردازش'}
            </Typography>
          </Box>
        ) : item.status === 'processing' ? (
          <Typography variant="body2" color="text.secondary">
            در حال پردازش...
          </Typography>
        ) : item.previewUrl ? (
          <img
            src={item.previewUrl}
            alt={item.fileName}
            style={{
              maxWidth: '90%',
              maxHeight: '90%',
              objectFit: 'contain',
            }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary">
            در انتظار...
          </Typography>
        )}
      </Box>

      <CardContent sx={{ flexGrow: 1, pt: 1.5 }}>
        <Tooltip title={item.fileName}>
          <Typography
            variant="subtitle2"
            fontWeight="bold"
            noWrap
            sx={{ mb: 0.5 }}
          >
            {item.fileName}
          </Typography>
        </Tooltip>

        {/* Size Info */}
        {item.svgMeta?.width && item.svgMeta?.height && (
          <Typography variant="caption" color="text.secondary" display="block">
            {item.svgMeta.width} × {item.svgMeta.height}
            {item.svgMeta.unit && ` ${item.svgMeta.unit}`}
          </Typography>
        )}

        {/* File Size */}
        <Typography variant="caption" color="text.secondary" display="block">
          {(item.file.size / 1024).toFixed(1)} KB
        </Typography>

        {/* Type Badge */}
        {getTypeBadge()}

        {/* Tags */}
        {item.tagIds.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
            {item.tagIds.slice(0, 2).map((tagId, idx) => (
              <Chip
                key={idx}
                label={`Tag ${tagId}`}
                size="small"
                variant="outlined"
              />
            ))}
            {item.tagIds.length > 2 && (
              <Chip
                label={`+${item.tagIds.length - 2}`}
                size="small"
                variant="outlined"
              />
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

