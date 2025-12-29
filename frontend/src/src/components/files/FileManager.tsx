import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Divider,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Visibility as PreviewIcon,
  Download as DownloadIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  InsertDriveFile as FileIcon,
} from '@mui/icons-material';
import { FileUpload } from './FileUpload';
import { FilePreview } from './FilePreview';
import { useFileDownload } from '../../hooks/useFileDownload';
import { useToast } from '../../hooks/useToast';

interface FileItem {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
}

interface FileManagerProps {
  files: FileItem[];
  onFileUpload: (file: File, sectionId: string) => Promise<void>;
  onFileDelete: (fileId: string) => Promise<void>;
  sectionId: string;
  sectionTitle: string;
  fileType: 'customer_reference' | 'final_design';
  disabled?: boolean;
}

export const FileManager: React.FC<FileManagerProps> = ({
  files,
  onFileUpload,
  onFileDelete,
  sectionId,
  sectionTitle,
  fileType,
  disabled = false,
}) => {
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const { downloadFile, previewFile: previewFileUtil } = useFileDownload();
  const toast = useToast();

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      await onFileUpload(file, sectionId);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleFileDelete = async (fileId: string) => {
    try {
      await onFileDelete(fileId);
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleFileDownload = async (file: FileItem) => {
    await downloadFile(file.url, {
      filename: file.name,
      showToast: true,
    });
  };

  const handleFilePreview = async (file: FileItem) => {
    await previewFileUtil(file.url);
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <ImageIcon color="primary" />;
    } else if (type === 'application/pdf') {
      return <PdfIcon color="error" />;
    } else {
      return <FileIcon color="action" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const getFileTypeLabel = () => {
    return fileType === 'customer_reference' ? 'تصویر مرجع مشتری' : 'فایل نهایی طراح';
  };

  const acceptedTypes = fileType === 'customer_reference' 
    ? ['image/*'] 
    : ['image/*', 'application/pdf'];

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {getFileTypeLabel()} - {sectionTitle}
        </Typography>

        {/* آپلود فایل */}
        <Box sx={{ mb: 3 }}>
          <FileUpload
            onFileSelect={handleFileUpload}
            acceptedTypes={acceptedTypes}
            maxSize={10}
            disabled={disabled || uploading}
            label={`آپلود ${getFileTypeLabel()}`}
            helperText="فایل‌های تصویری (JPG, PNG) و PDF قابل قبول هستند"
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* لیست فایل‌ها */}
        {files.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <FileIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              هیچ فایلی آپلود نشده است
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {files.map((file) => (
              <Grid item xs={12} sm={6} md={4} key={file.id}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {getFileIcon(file.type)}
                      <Box sx={{ ml: 1, flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight="medium" noWrap>
                          {file.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatFileSize(file.size)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Chip
                        label={file.type.split('/')[1].toUpperCase()}
                        size="small"
                        color={file.type.startsWith('image/') ? 'primary' : 'default'}
                      />
                    </Box>

                    <Typography variant="caption" color="text.secondary" display="block">
                      آپلود شده توسط: {file.uploadedBy}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      تاریخ: {formatDate(file.uploadedAt)}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                      <Tooltip title="پیش‌نمایش">
                        <IconButton
                          size="small"
                          onClick={() => handleFilePreview(file)}
                        >
                          <PreviewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="دانلود">
                        <IconButton
                          size="small"
                          onClick={() => handleFileDownload(file)}
                        >
                          <DownloadIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {!disabled && (
                        <Tooltip title="حذف">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleFileDelete(file.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* دیالوگ پیش‌نمایش */}
        <FilePreview
          open={!!previewFile}
          onClose={() => setPreviewFile(null)}
          file={previewFile || { name: '', url: '', type: '' }}
          onDownload={handleFileDownload}
        />
      </CardContent>
    </Card>
  );
};
