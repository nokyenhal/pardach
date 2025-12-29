import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  IconButton,
  Alert,
  CircularProgress,
  Autocomplete,
  FormControlLabel,
  Switch,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Upload as UploadIcon,
  CloudUpload as CloudUploadIcon,
  Preview as PreviewIcon,
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { designsApi } from '../../../services/api/designs';
import { catalogMetaApi } from '../../../services/api/catalog-meta';
import { MainLayout } from '../../../app/layout/MainLayout';

interface DesignFormData {
  title: string;
  description: string;
  design_type: string;
  status: string;
  tags: string[];
  categories: string[];
  families: string[];
  is_featured: boolean;
  is_public: boolean;
  suitable_locations: string[];
  notes: string;
}

interface DesignFile {
  id: string;
  file_url: string;
  file_name: string;
  file_size: number;
  file_type: string;
  is_primary: boolean;
  created_at: string;
}

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
  name: string;
  size: number;
  type: string;
}

const schema = yup.object({
  title: yup
    .string()
    .required('عنوان طرح الزامی است')
    .min(3, 'عنوان باید حداقل ۳ کاراکتر باشد'),
  description: yup
    .string()
    .required('توضیحات الزامی است')
    .min(10, 'توضیحات باید حداقل ۱۰ کاراکتر باشد'),
  design_type: yup
    .string()
    .required('نوع طرح الزامی است'),
  status: yup
    .string()
    .required('وضعیت الزامی است'),
  tags: yup
    .array()
    .of(yup.string())
    .min(1, 'حداقل یک تگ انتخاب کنید'),
  categories: yup
    .array()
    .of(yup.string())
    .min(1, 'حداقل یک دسته‌بندی انتخاب کنید'),
  families: yup
    .array()
    .of(yup.string()),
  is_featured: yup.boolean(),
  is_public: yup.boolean(),
  suitable_locations: yup
    .array()
    .of(yup.string()),
  notes: yup.string(),
});

const designTypes = [
  { value: 'pattern', label: 'الگو' },
  { value: 'template', label: 'قالب' },
  { value: 'decoration', label: 'تزئین' },
  { value: 'border', label: 'حاشیه' },
  { value: 'background', label: 'پس‌زمینه' },
];

const statusOptions = [
  { value: 'draft', label: 'پیش‌نویس' },
  { value: 'active', label: 'فعال' },
  { value: 'review', label: 'در حال بررسی' },
  { value: 'archived', label: 'آرشیو شده' },
];

const EditDesignPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [existingFiles, setExistingFiles] = useState<DesignFile[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [newTag, setNewTag] = useState('');
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [deleteFileId, setDeleteFileId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<DesignFormData>({
    resolver: yupResolver(schema) as any,
  });

  // Fetch design data
  const { data: designResponse, isLoading, error } = useQuery({
    queryKey: ['design', id],
    queryFn: async () => {
      const response = await designsApi.getDesign(id!);
      return (response as any)?.data || response;
    },
    enabled: !!id,
  });

  const design = designResponse;

  // Fetch data
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: catalogMetaApi.getCategories,
  });

  const { data: families = [] } = useQuery({
    queryKey: ['families'],
    queryFn: catalogMetaApi.getFamilies,
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: catalogMetaApi.getTags,
  });

  // Update form when design data loads
  useEffect(() => {
    if (design) {
      const designData = design as any;
      reset({
        title: designData.title,
        description: designData.description,
        design_type: designData.design_type,
        status: designData.status,
        tags: designData.tags?.map((tag: any) => tag.name || tag) || [],
        categories: designData.categories?.map((cat: any) => cat.name || cat) || [],
        families: designData.families?.map((family: any) => family.name || family) || [],
        is_featured: designData.is_featured,
        is_public: designData.is_public,
        suitable_locations: designData.suitable_locations?.map((loc: any) => loc.name || loc) || [],
        notes: designData.notes || '',
      });
      setExistingFiles(designData.files || []);
    }
  }, [design, reset]);

  // Update design mutation
  const updateDesignMutation = useMutation({
    mutationFn: (data: DesignFormData & { files: UploadedFile[]; deletedFiles: string[] }) => {
      const formData = new FormData();
      
      // Add design data
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('design_type', data.design_type);
      formData.append('status', data.status);
      formData.append('is_featured', data.is_featured.toString());
      formData.append('is_public', data.is_public.toString());
      formData.append('notes', data.notes || '');
      
      // Add arrays
      data.tags.forEach(tag => formData.append('tags', tag));
      data.categories.forEach(category => formData.append('categories', category));
      data.families.forEach(family => formData.append('families', family));
      data.suitable_locations.forEach(location => formData.append('suitable_locations', location));
      
      // Add new files
      data.files.forEach((file) => {
        formData.append('files', file.file);
        formData.append('file_names', file.name);
      });
      
      // Add deleted files
      data.deletedFiles.forEach(fileId => formData.append('deleted_files', fileId));
      
      return designsApi.updateDesign(id!, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      queryClient.invalidateQueries({ queryKey: ['design', id] });
      navigate(`/catalog/${id}`);
    },
    onError: (error: any) => {
      console.error('Update design error:', error);
    },
  });

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: (fileId: string) => designsApi.deleteDesignFile(id!, fileId),
    onSuccess: () => {
      setExistingFiles(prev => prev.filter(file => file.id !== deleteFileId));
      setDeleteFileId(null);
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    files.forEach((file) => {
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const uploadedFile: UploadedFile = {
            id: Math.random().toString(36).substr(2, 9),
            file,
            preview: e.target?.result as string,
            name: file.name,
            size: file.size,
            type: file.type,
          };
          setUploadedFiles(prev => [...prev, uploadedFile]);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleRemoveUploadedFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleDeleteExistingFile = (fileId: string) => {
    setDeleteFileId(fileId);
  };

  const confirmDeleteFile = () => {
    if (deleteFileId) {
      deleteFileMutation.mutate(deleteFileId);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !watch('tags').includes(newTag.trim())) {
      setValue('tags', [...watch('tags'), newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setValue('tags', watch('tags').filter(tag => tag !== tagToRemove));
  };

  const onSubmit = (data: DesignFormData) => {
    const deletedFiles = existingFiles
      .filter(file => !file.is_primary)
      .map(file => file.id);
    
    updateDesignMutation.mutate({ 
      ...data, 
      files: uploadedFiles,
      deletedFiles 
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (isLoading) {
    return (
      <MainLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (error || !design) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری طرح: {error instanceof Error ? error.message : 'طرح یافت نشد'}
        </Alert>
        <Button onClick={() => navigate('/catalog')}>
          بازگشت به لیست طرح‌ها
        </Button>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate(`/catalog/${id}`)}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            ویرایش طرح: {(design as any).title || 'نامشخص'}
          </Typography>
        </Box>

        <form onSubmit={handleSubmit(onSubmit as any)}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  اطلاعات اصلی
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      {...register('title')}
                      fullWidth
                      label="عنوان طرح"
                      error={!!errors.title}
                      helperText={errors.title?.message}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      {...register('description')}
                      fullWidth
                      multiline
                      rows={4}
                      label="توضیحات"
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={!!errors.design_type}>
                      <InputLabel>نوع طرح</InputLabel>
                      <Select
                        {...register('design_type')}
                        label="نوع طرح"
                      >
                        {designTypes.map((type) => (
                          <MenuItem key={type.value} value={type.value}>
                            {type.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={!!errors.status}>
                      <InputLabel>وضعیت</InputLabel>
                      <Select
                        {...register('status')}
                        label="وضعیت"
                      >
                        {statusOptions.map((status) => (
                          <MenuItem key={status.value} value={status.value}>
                            {status.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      {...register('notes')}
                      fullWidth
                      multiline
                      rows={3}
                      label="یادداشت‌ها (اختیاری)"
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* Categories and Tags */}
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  دسته‌بندی و تگ‌ها
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Autocomplete
                      multiple
                      options={categories.map(cat => cat.name)}
                      value={watch('categories')}
                      onChange={(_, newValue) => setValue('categories', newValue)}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            variant="outlined"
                            label={option}
                            {...getTagProps({ index })}
                            key={option}
                          />
                        ))
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="دسته‌بندی‌ها"
                          error={!!errors.categories}
                          helperText={errors.categories?.message}
                        />
                      )}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Autocomplete
                      multiple
                      options={families.map(family => family.name)}
                      value={watch('families')}
                      onChange={(_, newValue) => setValue('families', newValue)}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            variant="outlined"
                            label={option}
                            {...getTagProps({ index })}
                            key={option}
                          />
                        ))
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="خانواده‌ها (اختیاری)"
                        />
                      )}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box display="flex" gap={1} mb={2}>
                      <TextField
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="تگ جدید"
                        size="small"
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      />
                      <Button
                        variant="outlined"
                        onClick={handleAddTag}
                        disabled={!newTag.trim()}
                      >
                        افزودن
                      </Button>
                    </Box>
                    
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {watch('tags').map((tag) => (
                        <Chip
                          key={tag}
                          label={tag}
                          onDelete={() => handleRemoveTag(tag)}
                          color="primary"
                        />
                      ))}
                    </Box>
                    {errors.tags && (
                      <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                        {errors.tags.message}
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {/* Sidebar */}
            <Grid item xs={12} md={4}>
              {/* Settings */}
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  تنظیمات
                </Typography>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={watch('is_featured')}
                      onChange={(e) => setValue('is_featured', e.target.checked)}
                    />
                  }
                  label="نشان‌شده"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={watch('is_public')}
                      onChange={(e) => setValue('is_public', e.target.checked)}
                    />
                  }
                  label="عمومی"
                />
              </Paper>

              {/* File Management */}
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  مدیریت فایل‌ها
                </Typography>
                
                {/* Upload New Files */}
                <Box
                  sx={{
                    border: '2px dashed #ccc',
                    borderRadius: 2,
                    p: 2,
                    textAlign: 'center',
                    mb: 2,
                    cursor: 'pointer',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'action.hover',
                    },
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <CloudUploadIcon sx={{ fontSize: 32, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body2">
                    افزودن فایل جدید
                  </Typography>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,application/pdf,.svg"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </Box>

                {/* Existing Files */}
                {existingFiles.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      فایل‌های موجود
                    </Typography>
                    {existingFiles.map((file) => (
                      <Card key={file.id} sx={{ mb: 1 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body2" noWrap sx={{ flexGrow: 1 }}>
                              {file.file_name}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={() => setPreviewFile(file.file_url)}
                            >
                              <PreviewIcon />
                            </IconButton>
                            {!file.is_primary && (
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteExistingFile(file.id)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {formatFileSize(file.file_size)}
                          </Typography>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                )}

                {/* New Uploaded Files */}
                {uploadedFiles.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      فایل‌های جدید
                    </Typography>
                    {uploadedFiles.map((file) => (
                      <Card key={file.id} sx={{ mb: 1 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body2" noWrap sx={{ flexGrow: 1 }}>
                              {file.name}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={() => setPreviewFile(file.preview)}
                            >
                              <PreviewIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveUploadedFile(file.id)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {formatFileSize(file.size)}
                          </Typography>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>

          {/* Submit Button */}
          <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
            <Button
              variant="outlined"
              onClick={() => navigate(`/catalog/${id}`)}
            >
              انصراف
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={updateDesignMutation.isPending}
            >
              {updateDesignMutation.isPending ? (
                <>
                  <CircularProgress size={20} sx={{ mr: 1 }} />
                  در حال ذخیره...
                </>
              ) : (
                'ذخیره تغییرات'
              )}
            </Button>
          </Box>
        </form>

        {/* File Preview Modal */}
        {previewFile && (
          <Box
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              bgcolor: 'rgba(0,0,0,0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
            }}
            onClick={() => setPreviewFile(null)}
          >
            <Box
              sx={{
                maxWidth: '90vw',
                maxHeight: '90vh',
                bgcolor: 'white',
                borderRadius: 2,
                overflow: 'hidden',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={previewFile}
                alt="Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Box>
        )}

        {/* Delete File Confirmation Dialog */}
        <Dialog
          open={!!deleteFileId}
          onClose={() => setDeleteFileId(null)}
        >
          <DialogTitle>تأیید حذف فایل</DialogTitle>
          <DialogContent>
            <Typography>
              آیا از حذف این فایل اطمینان دارید؟ این عمل قابل بازگشت نیست.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteFileId(null)}>
              انصراف
            </Button>
            <Button
              onClick={confirmDeleteFile}
              color="error"
              disabled={deleteFileMutation.isPending}
            >
              {deleteFileMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default EditDesignPage;
