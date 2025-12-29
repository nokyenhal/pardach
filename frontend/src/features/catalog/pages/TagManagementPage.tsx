import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Tooltip,
  Autocomplete,
  Stack,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogMetaApi } from '../../../services/api/catalog-meta';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useNavigate } from 'react-router-dom';

interface TagFormData {
  name: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
  designs_count?: number;
}

const schema = yup.object({
  name: yup
    .string()
    .required('نام تگ الزامی است')
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد')
    .max(50, 'نام نمی‌تواند بیش از ۵۰ کاراکتر باشد'),
});

const TagManagementPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<TagFormData>({
    resolver: yupResolver(schema) as any,
  });

  // Fetch tags
  const { data: tags = [], isLoading, error } = useQuery({
    queryKey: ['tags'],
    queryFn: catalogMetaApi.getTags,
  });

  // Filter tags based on search
  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Create tag mutation
  const createTagMutation = useMutation({
    mutationFn: (data: TagFormData) => catalogMetaApi.createTag(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setOpenDialog(false);
      reset();
    },
  });

  // Update tag mutation
  const updateTagMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: TagFormData }) =>
      catalogMetaApi.updateTag(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setOpenDialog(false);
      setEditingTag(null);
      reset();
    },
  });

  // Delete tag mutation
  const deleteTagMutation = useMutation({
    mutationFn: (id: string) => catalogMetaApi.deleteTag(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
  });

  const handleOpenDialog = (tag?: Tag) => {
    if (tag) {
      setEditingTag(tag);
      setValue('name', tag.name);
    } else {
      setEditingTag(null);
      reset();
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTag(null);
    reset();
  };

  const onSubmit = (data: TagFormData) => {
    if (editingTag) {
      updateTagMutation.mutate({ id: editingTag.id, data });
    } else {
      createTagMutation.mutate(data);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('آیا از حذف این تگ اطمینان دارید؟')) {
      deleteTagMutation.mutate(id);
    }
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

  if (error) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری تگ‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
        </Alert>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate('/catalog')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            مدیریت تگ‌ها
          </Typography>
        </Box>

        {/* Search and Actions */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <TextField
            placeholder="جستجو در تگ‌ها..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ minWidth: 300 }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            افزودن تگ
          </Button>
        </Box>

        {/* Tags Count */}
        <Box mb={3}>
          <Typography variant="body1" color="text.secondary">
            {filteredTags.length} تگ از {tags.length} تگ موجود
          </Typography>
        </Box>

        {/* Tags Grid */}
        <Grid container spacing={2}>
          {filteredTags.map((tag) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={tag.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Chip
                      label={tag.name}
                      color="primary"
                      variant="outlined"
                      sx={{ fontWeight: 'bold' }}
                    />
                    <Chip
                      label={`${tag.designs_count || 0} طرح`}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    ایجاد شده در {new Date(tag.created_at).toLocaleDateString('fa-IR')}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => handleOpenDialog(tag)}
                  >
                    ویرایش
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => handleDelete(tag.id)}
                    disabled={deleteTagMutation.isPending}
                  >
                    حذف
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {filteredTags.length === 0 && searchTerm && (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              هیچ تگی یافت نشد
            </Typography>
            <Typography variant="body2" color="text.secondary">
              برای "{searchTerm}" هیچ نتیجه‌ای پیدا نشد
            </Typography>
          </Paper>
        )}

        {/* Create/Edit Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {editingTag ? 'ویرایش تگ' : 'افزودن تگ جدید'}
          </DialogTitle>
          <form onSubmit={handleSubmit(onSubmit as any)}>
            <DialogContent>
              <TextField
                {...register('name')}
                fullWidth
                label="نام تگ"
                error={!!errors.name}
                helperText={errors.name?.message}
                placeholder="مثال: دکوک، پلیوار، بنارسی"
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>
                انصراف
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={createTagMutation.isPending || updateTagMutation.isPending}
              >
                {createTagMutation.isPending || updateTagMutation.isPending ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    در حال ذخیره...
                  </>
                ) : editingTag ? 'ذخیره تغییرات' : 'افزودن'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default TagManagementPage;
