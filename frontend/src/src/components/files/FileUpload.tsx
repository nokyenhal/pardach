import React, { useState, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Visibility as PreviewIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { apiClient } from '../../services/api/client';
import { useToast } from '../../hooks/useToast';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  onFilePreview?: (file: File) => void;
  onFileDownload?: (file: File) => void;
  onUploadSuccess?: (response: any) => void;
  onUploadError?: (error: any) => void;
  acceptedTypes?: string[];
  maxSize?: number; // in MB
  existingFile?: {
    name: string;
    url: string;
    size?: number;
  };
  disabled?: boolean;
  label?: string;
  helperText?: string;
  uploadEndpoint?: string;
  orderId?: string;
  fileType?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onFileRemove,
  onFilePreview,
  onFileDownload,
  onUploadSuccess,
  onUploadError,
  acceptedTypes = ['image/*', 'application/pdf'],
  maxSize = 10, // 10MB
  existingFile,
  disabled = false,
  label = 'آپلود فایل',
  helperText,
  uploadEndpoint,
  orderId,
  fileType,
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setError(null);

    // بررسی حجم فایل
    if (file.size > maxSize * 1024 * 1024) {
      setError(`حجم فایل نباید بیشتر از ${maxSize} مگابایت باشد`);
      return;
    }

    // بررسی نوع فایل
    const isValidType = acceptedTypes.some(type => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.slice(0, -1));
      }
      return file.type === type;
    });

    if (!isValidType) {
      setError('نوع فایل مجاز نیست');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // اگر uploadEndpoint مشخص شده باشد، فایل را آپلود کن
      if (uploadEndpoint && orderId && fileType) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('file_type', fileType);

        const response = await apiClient.post(
          `${uploadEndpoint}/${orderId}/${fileType}/`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
              const progress = Math.round(
                (progressEvent.loaded * 100) / (progressEvent.total || 1)
              );
              setUploadProgress(progress);
            },
          }
        );

        setUploading(false);
        setUploadProgress(100);
        
        if (onUploadSuccess) {
          onUploadSuccess(response.data);
        }
        
        toast.success('فایل با موفقیت آپلود شد');
      } else {
        // شبیه‌سازی آپلود برای backward compatibility
        const interval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 100) {
              clearInterval(interval);
              setUploading(false);
              onFileSelect(file);
              return 100;
            }
            return prev + 10;
          });
        }, 100);
      }
    } catch (error: any) {
      setUploading(false);
      setUploadProgress(0);
      setError(error.message || 'خطا در آپلود فایل');
      
      if (onUploadError) {
        onUploadError(error);
      }
      
      toast.error('خطا در آپلود فایل');
    }
  }, [acceptedTypes, maxSize, onFileSelect, uploadEndpoint, orderId, fileType, onUploadSuccess, onUploadError, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxFiles: 1,
    disabled: disabled || uploading,
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return '📄';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return '🖼️';
      default:
        return '📁';
    }
  };

  return (
    <Box>
      {label && (
        <Typography variant="subtitle2" gutterBottom>
          {label}
        </Typography>
      )}

      {existingFile ? (
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span style={{ fontSize: '1.5rem' }}>
              {getFileIcon(existingFile.name)}
            </span>
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {existingFile.name}
              </Typography>
              {existingFile.size && (
                <Typography variant="caption" color="text.secondary">
                  {formatFileSize(existingFile.size)}
                </Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {onFilePreview && (
              <Tooltip title="پیش‌نمایش">
                <IconButton
                  size="small"
                  onClick={() => onFilePreview(existingFile as any)}
                >
                  <PreviewIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {onFileDownload && (
              <Tooltip title="دانلود">
                <IconButton
                  size="small"
                  onClick={() => onFileDownload(existingFile as any)}
                >
                  <DownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {onFileRemove && (
              <Tooltip title="حذف">
                <IconButton
                  size="small"
                  color="error"
                  onClick={onFileRemove}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
      ) : (
        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 3,
            textAlign: 'center',
            cursor: disabled || uploading ? 'not-allowed' : 'pointer',
            bgcolor: isDragActive ? 'action.hover' : 'transparent',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          <input {...getInputProps()} />
          
          {uploading ? (
            <Box>
              <CircularProgress size={40} sx={{ mb: 2 }} />
              <Typography variant="body2" gutterBottom>
                در حال آپلود...
              </Typography>
              <LinearProgress
                variant="determinate"
                value={uploadProgress}
                sx={{ width: '100%', mt: 1 }}
              />
            </Box>
          ) : (
            <Box>
              <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
              <Typography variant="body1" gutterBottom>
                {isDragActive ? 'فایل را اینجا رها کنید' : 'فایل را اینجا بکشید یا کلیک کنید'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                یا کلیک کنید تا فایل انتخاب کنید
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {helperText && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {helperText}
        </Typography>
      )}

      <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {acceptedTypes.map((type) => (
          <Chip
            key={type}
            label={type}
            size="small"
            variant="outlined"
          />
        ))}
        <Chip
          label={`حداکثر ${maxSize}MB`}
          size="small"
          variant="outlined"
          color="info"
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};
