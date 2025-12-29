import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
  Download as DownloadIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
} from '@mui/icons-material';

interface FilePreviewProps {
  open: boolean;
  onClose: () => void;
  file: {
    name: string;
    url: string;
    type: string;
    size?: number;
  };
  onDownload?: (file: { name: string; url: string }) => void;
}

export const FilePreview: React.FC<FilePreviewProps> = ({
  open,
  onClose,
  file,
  onDownload,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const handleImageLoad = () => {
    setLoading(false);
    setError(null);
  };

  const handleImageError = () => {
    setLoading(false);
    setError('خطا در بارگذاری تصویر');
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload(file);
    } else {
      // دانلود مستقیم
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      link.click();
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error" sx={{ m: 2 }}>
          {error}
        </Alert>
      );
    }

    if (file.type.startsWith('image/')) {
      return (
        <Box sx={{ textAlign: 'center', p: 2 }}>
          <Box
            sx={{
              display: 'inline-block',
              transform: `scale(${zoom})`,
              transition: 'transform 0.3s ease',
              maxWidth: '100%',
              maxHeight: '70vh',
            }}
          >
            <img
              src={file.url}
              alt={file.name}
              style={{
                maxWidth: '100%',
                maxHeight: '70vh',
                objectFit: 'contain',
              }}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          </Box>
        </Box>
      );
    }

    if (file.type === 'application/pdf') {
      return (
        <Box sx={{ height: '70vh' }}>
          <iframe
            src={file.url}
            width="100%"
            height="100%"
            style={{ border: 'none' }}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        </Box>
      );
    }

    return (
      <Box sx={{ textAlign: 'center', p: 4 }}>
        <Typography variant="h6" gutterBottom>
          پیش‌نمایش در دسترس نیست
        </Typography>
        <Typography variant="body2" color="text.secondary">
          این نوع فایل قابل پیش‌نمایش نیست
        </Typography>
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '90vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" noWrap>
            {file.name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {file.type.startsWith('image/') && (
              <>
                <IconButton onClick={handleZoomOut} size="small">
                  <ZoomOutIcon />
                </IconButton>
                <IconButton onClick={handleZoomIn} size="small">
                  <ZoomInIcon />
                </IconButton>
              </>
            )}
            <IconButton onClick={handleDownload} size="small">
              <DownloadIcon />
            </IconButton>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
        {renderContent()}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleDownload} startIcon={<DownloadIcon />}>
          دانلود
        </Button>
        <Button onClick={onClose}>
          بستن
        </Button>
      </DialogActions>
    </Dialog>
  );
};
