import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Autocomplete,
  FormControlLabel,
  Switch,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  CloudUpload as CloudUploadIcon,
  Preview as PreviewIcon,
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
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

const steps = [
  'اطلاعات اصلی',
  'دسته‌بندی و تگ‌ها',
  'آپلود فایل‌ها',
  'بررسی و تأیید',
];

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
];

const CreateDesignPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeStep, setActiveStep] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [newTag, setNewTag] = useState('');
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control,
  } = useForm<DesignFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      status: 'draft',
      design_type: 'pattern',
      is_featured: false,
      is_public: true,
      tags: [],
      categories: [],
      families: [],
      suitable_locations: [],
    },
  });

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

  // Create design mutation
  const createDesignMutation = useMutation({
    mutationFn: (data: DesignFormData & { files: UploadedFile[] }) => {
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
      
      // Add files
      data.files.forEach((file, index) => {
        formData.append(`files`, file.file);
        formData.append(`file_names`, file.name);
      });
      
      return designsApi.createDesign(formData);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      navigate(`/catalog/${response.data.id}`);
    },
    onError: (error: any) => {
      console.error('Create design error:', error);
    },
  });

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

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

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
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
    if (uploadedFiles.length === 0) {
      alert('لطفاً حداقل یک فایل آپلود کنید');
      return;
    }
    
    createDesignMutation.mutate({ ...data, files: uploadedFiles });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate('/catalog')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            ایجاد طرح جدید
          </Typography>
        </Box>

        {/* Stepper */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Stepper activeStep={activeStep} orientation="horizontal">
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        <form onSubmit={handleSubmit(onSubmit as any)}>
          {/* Step 1: Basic Information */}
          {activeStep === 0 && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                اطلاعات اصلی طرح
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
          )}

          {/* Step 2: Categories and Tags */}
          {activeStep === 1 && (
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
          )}

          {/* Step 3: File Upload */}
          {activeStep === 2 && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                آپلود فایل‌ها
              </Typography>
              
              {/* Upload Area */}
              <Box
                sx={{
                  border: '2px dashed #ccc',
                  borderRadius: 2,
                  p: 4,
                  textAlign: 'center',
                  mb: 3,
                  cursor: 'pointer',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'action.hover',
                  },
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  فایل‌ها را اینجا بکشید یا کلیک کنید
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  فرمت‌های پشتیبانی شده: PNG, JPG, JPEG, PDF, SVG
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

              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <Grid container spacing={2}>
                  {uploadedFiles.map((file) => (
                    <Grid item xs={12} sm={6} md={4} key={file.id}>
                      <Card>
                        <CardMedia
                          component="img"
                          height="150"
                          image={file.preview}
                          alt={file.name}
                          sx={{ objectFit: 'cover' }}
                        />
                        <CardContent>
                          <Typography variant="subtitle2" noWrap>
                            {file.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatFileSize(file.size)}
                          </Typography>
                        </CardContent>
                        <CardActions>
                          <IconButton
                            size="small"
                            onClick={() => setPreviewFile(file)}
                          >
                            <PreviewIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveFile(file.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </CardActions>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Paper>
          )}

          {/* Step 4: Review and Confirm */}
          {activeStep === 3 && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                بررسی و تأیید
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    اطلاعات طرح
                  </Typography>
                  <Box sx={{ pl: 2 }}>
                    <Typography><strong>عنوان:</strong> {watch('title')}</Typography>
                    <Typography><strong>توضیحات:</strong> {watch('description')}</Typography>
                    <Typography><strong>نوع:</strong> {designTypes.find(t => t.value === watch('design_type'))?.label}</Typography>
                    <Typography><strong>وضعیت:</strong> {statusOptions.find(s => s.value === watch('status'))?.label}</Typography>
                    <Typography><strong>تگ‌ها:</strong> {watch('tags').join(', ')}</Typography>
                    <Typography><strong>دسته‌بندی‌ها:</strong> {watch('categories').join(', ')}</Typography>
                    {watch('families').length > 0 && (
                      <Typography><strong>خانواده‌ها:</strong> {watch('families').join(', ')}</Typography>
                    )}
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    فایل‌های آپلود شده
                  </Typography>
                  <Box sx={{ pl: 2 }}>
                    <Typography><strong>تعداد فایل‌ها:</strong> {uploadedFiles.length}</Typography>
                    {uploadedFiles.map((file) => (
                      <Typography key={file.id} variant="body2">
                        • {file.name} ({formatFileSize(file.size)})
                      </Typography>
                    ))}
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Navigation Buttons */}
          <Box display="flex" justifyContent="space-between" mt={4}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              قبلی
            </Button>
            
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={createDesignMutation.isPending}
                >
                  {createDesignMutation.isPending ? (
                    <>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      در حال ایجاد...
                    </>
                  ) : (
                    'ایجاد طرح'
                  )}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                >
                  بعدی
                </Button>
              )}
            </Box>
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
                src={previewFile.preview}
                alt={previewFile.name}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Box>
        )}
      </Box>
    </MainLayout>
  );
};

export default CreateDesignPage;
