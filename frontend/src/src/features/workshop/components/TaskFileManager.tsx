import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Alert,
  Box,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Download as DownloadIcon,
  Preview as PreviewIcon,
  Delete as DeleteIcon,
  AttachFile as AttachFileIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { TaskFile } from '../../../shared/types/workshop.types';
import { useToast } from '../../../hooks/useToast';
import { useFileDownload } from '../../../hooks/useFileDownload';

interface TaskFileManagerProps {
  open: boolean;
  onClose: () => void;
  taskId: string;
  files: TaskFile[];
  onFileUpload: (file: File, fileType: string) => Promise<void>;
  onFileDelete: (fileId: string) => Promise<void>;
  isLoading?: boolean;
}

const FILE_TYPES = [
  { value: 'input', label: 'ورودی' },
  { value: 'output', label: 'خروجی' },
  { value: 'preview', label: 'پیش‌نمایش' },
  { value: 'qc_photo', label: 'عکس کنترل کیفیت' },
  { value: 'document', label: 'مستندات' },
  { value: 'template', label: 'قالب' },
];

const schema = yup.object({
  file: yup.mixed().required('انتخاب فایل الزامی است'),
  file_type: yup.string().required('نوع فایل الزامی است'),
});

export const TaskFileManager: React.FC<TaskFileManagerProps> = ({
  open,
  onClose,
  taskId,
  files,
  onFileUpload,
  onFileDelete,
  isLoading = false,
}) => {
  const toast = useToast();
  const { downloadFile, previewFile } = useFileDownload();
  const [uploading, setUploading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      file: null,
      file_type: 'input',
    },
  });

  const selectedFile = watch('file');

  const handleFormSubmit = async (data: any) => {
    try {
      setUploading(true);
      await onFileUpload(data.file, data.file_type);
      reset();
      toast.success('فایل با موفقیت آپلود شد');
    } catch (error) {
      toast.error('خطا در آپلود فایل');
    } finally {
      setUploading(false);
    }
  };

  const handleFileDownload = async (file: TaskFile) => {
    try {
      await downloadFile(`/workshop/task-files/${file.id}/download/`, { filename: file.filename || file.file_name || 'file' });
      toast.success('فایل دانلود شد');
    } catch (error) {
      toast.error('خطا در دانلود فایل');
    }
  };

  const handleFilePreview = async (file: TaskFile) => {
    try {
      await previewFile(`/workshop/task-files/${file.id}/download/`);
    } catch (error) {
      toast.error('خطا در پیش‌نمایش فایل');
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      await onFileDelete(fileId);
      toast.success('فایل حذف شد');
    } catch (error) {
      toast.error('خطا در حذف فایل');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileTypeLabel = (fileType: string) => {
    const type = FILE_TYPES.find(t => t.value === fileType);
    return type ? type.label : fileType;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>مدیریت فایل‌های تسک</DialogTitle>
      
      <DialogContent>
        {/* Upload Form */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            آپلود فایل جدید
          </Typography>
          
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="file"
                  control={control}
                  render={({ field }) => (
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      fullWidth
                      sx={{ height: 56 }}
                    >
                      {selectedFile ? (selectedFile as File).name : 'انتخاب فایل'}
                      <input
                        type="file"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            field.onChange(file);
                          }
                        }}
                      />
                    </Button>
                  )}
                />
                {errors.file && (
                  <Typography color="error" variant="caption">
                    {errors.file.message}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="file_type"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.file_type}>
                      <InputLabel>نوع فایل</InputLabel>
                      <Select {...field} label="نوع فایل">
                        {FILE_TYPES.map((type) => (
                          <MenuItem key={type.value} value={type.value}>
                            {type.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
                {errors.file_type && (
                  <Typography color="error" variant="caption">
                    {errors.file_type.message}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={uploading || isLoading}
                  startIcon={<UploadIcon />}
                >
                  {uploading ? 'در حال آپلود...' : 'آپلود فایل'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Box>

        {/* Files List */}
        <Box>
          <Typography variant="h6" gutterBottom>
            فایل‌های موجود ({files.length})
          </Typography>
          
          {files.length === 0 ? (
            <Alert severity="info">
              هیچ فایلی برای این تسک آپلود نشده است.
            </Alert>
          ) : (
            <List>
              {files.map((file) => (
                <ListItem key={file.id} divider>
                  <AttachFileIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <ListItemText
                    primary={file.filename || file.file_name || 'نام فایل'}
                    secondary={
                      <Box>
                        <Typography variant="caption" display="block">
                          نوع: {getFileTypeLabel(file.file_type)}
                        </Typography>
                        <Typography variant="caption" display="block">
                          اندازه: {formatFileSize(file.file_size)}
                        </Typography>
                        <Typography variant="caption" display="block">
                          آپلود شده توسط: {file.uploaded_by_name || `${file.uploaded_by?.first_name} ${file.uploaded_by?.last_name}`}
                        </Typography>
                        <Typography variant="caption" display="block">
                          تاریخ: {new Date(file.uploaded_at || file.created_at).toLocaleDateString('fa-IR')}
                        </Typography>
                      </Box>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleFilePreview(file)}
                        title="پیش‌نمایش"
                      >
                        <PreviewIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleFileDownload(file)}
                        title="دانلود"
                      >
                        <DownloadIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteFile(file.id)}
                        title="حذف"
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          بستن
        </Button>
      </DialogActions>
    </Dialog>
  );
};
