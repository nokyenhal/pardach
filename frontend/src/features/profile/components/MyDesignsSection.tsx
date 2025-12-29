import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CardMedia,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  CloudUpload as UploadIcon,
} from '@mui/icons-material';

interface Design {
  id: string;
  title: string;
  thumbnail?: string;
  file_url?: string;
  created_at: string;
  status?: string;
}

interface MyDesignsSectionProps {
  designs?: Design[];
  isLoading?: boolean;
  onUpload?: (file: File) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onDownload?: (id: string) => Promise<void>;
  onView?: (id: string) => Promise<void>;
}

export const MyDesignsSection: React.FC<MyDesignsSectionProps> = ({
  designs = [],
  isLoading = false,
  onUpload,
  onDelete,
  onDownload,
  onView,
}) => {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setUploadDialogOpen(true);
    }
  };

  const handleUpload = async () => {
    if (selectedFile && onUpload) {
      await onUpload(selectedFile);
      setUploadDialogOpen(false);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این طرح را حذف کنید؟')) {
      await onDelete?.(id);
    }
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">طرح‌های من</Typography>
          <Button
            variant="contained"
            size="small"
            startIcon={<UploadIcon />}
            onClick={() => fileInputRef.current?.click()}
          >
            آپلود طرح
          </Button>
        </Box>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : designs.length === 0 ? (
          <Alert severity="info">
            طرحی آپلود نکرده‌اید. اولین طرح خود را آپلود کنید.
          </Alert>
        ) : (
          <Grid container spacing={2}>
            {designs.map((design) => (
              <Grid item xs={6} sm={4} md={3} key={design.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    '&:hover .design-actions': {
                      opacity: 1,
                    },
                  }}
                >
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={design.thumbnail || design.file_url || '/placeholder-design.jpg'}
                      alt={design.title}
                      sx={{ objectFit: 'cover' }}
                    />
                    <Box
                      className="design-actions"
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        bgcolor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        opacity: 0,
                        transition: 'opacity 0.2s',
                      }}
                    >
                      <IconButton
                        size="small"
                        sx={{ color: 'white' }}
                        onClick={() => onView?.(design.id)}
                        title="مشاهده"
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        sx={{ color: 'white' }}
                        onClick={() => onDownload?.(design.id)}
                        title="دانلود"
                      >
                        <DownloadIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        sx={{ color: 'white' }}
                        onClick={() => handleDelete(design.id)}
                        title="حذف"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                  <CardContent sx={{ flexGrow: 1, p: 1.5 }}>
                    <Typography variant="subtitle2" noWrap gutterBottom>
                      {design.title || 'بدون عنوان'}
                    </Typography>
                    {design.status && (
                      <Chip
                        label={design.status}
                        size="small"
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                    )}
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                      {new Date(design.created_at).toLocaleDateString('fa-IR')}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Upload Dialog */}
        <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>آپلود طرح</DialogTitle>
          <DialogContent>
            <Box sx={{ py: 2 }}>
              <Typography variant="body1" gutterBottom>
                فایل انتخاب شده:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedFile?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                برای بهترین کیفیت چاپ، تصویر با عرض بالای 2000px انتخاب کنید. فرمت‌های مجاز: JPG, PNG.
              </Typography>
              {selectedFile && (
                <Box
                  component="img"
                  src={URL.createObjectURL(selectedFile)}
                  alt="پیش‌نمایش"
                  sx={{
                    maxWidth: '100%',
                    maxHeight: 300,
                    mt: 2,
                    borderRadius: 1,
                  }}
                />
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setUploadDialogOpen(false)}>انصراف</Button>
            <Button onClick={handleUpload} variant="contained" disabled={!selectedFile}>
              آپلود
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

