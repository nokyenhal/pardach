import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Pagination,
  Stack,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Publish as PublishIcon,
  Unpublished as UnpublishIcon,
  ContentCopy as DuplicateIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { templatesApi, Template, TemplateFilters } from '../../../services/api/templates';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useNavigate } from 'react-router-dom';

const TemplatesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch data
  const { data: templatesData, isLoading, error } = useQuery({
    queryKey: ['templates', { search: searchTerm, is_published: statusFilter, page, pageSize, ordering: sortBy }],
    queryFn: () => templatesApi.getTemplates({
      search: searchTerm,
      is_published: statusFilter === 'published' ? true : statusFilter === 'draft' ? false : undefined,
      page,
      page_size: pageSize,
      ordering: sortBy === 'newest' ? '-created_at' : sortBy === 'oldest' ? 'created_at' : sortBy
    }),
  });

  const { data: statsData } = useQuery({
    queryKey: ['templates-stats'],
    queryFn: async () => {
      const response = await templatesApi.getTemplateStats();
      return response.data;
    },
  });
  const stats = statsData;

  // Mutations
  const deleteTemplateMutation = useMutation({
    mutationFn: templatesApi.deleteTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    },
  });

  const publishTemplateMutation = useMutation({
    mutationFn: templatesApi.publishTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const unpublishTemplateMutation = useMutation({
    mutationFn: templatesApi.unpublishTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const duplicateTemplateMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title?: string }) => templatesApi.duplicateTemplate(id, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const templates = templatesData?.data?.results || [];
  const totalCount = templatesData?.data?.count || 0;

  // Handlers
  const handleCreateTemplate = () => {
    navigate('/templates/new');
  };

  const handleEditTemplate = (template: Template) => {
    navigate(`/templates/${template.id}/edit`);
  };

  const handleViewTemplate = (template: Template) => {
    navigate(`/templates/${template.id}`);
  };

  const handleDeleteTemplate = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (templateToDelete) {
      deleteTemplateMutation.mutate(templateToDelete.id);
    }
  };

  const handlePublishTemplate = (template: Template) => {
    if (template.is_published) {
      unpublishTemplateMutation.mutate(template.id);
    } else {
      publishTemplateMutation.mutate(template.id);
    }
  };

  const handleDuplicateTemplate = (template: Template) => {
    duplicateTemplateMutation.mutate({ id: template.id });
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, template: Template) => {
    setAnchorEl(event.currentTarget);
    setSelectedTemplate(template);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTemplate(null);
  };

  const getStatusColor = (isPublished: boolean) => {
    return isPublished ? 'success' : 'warning';
  };

  const getStatusLabel = (isPublished: boolean) => {
    return isPublished ? 'منتشر شده' : 'پیش‌نویس';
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
        <Alert severity="error">
          خطا در بارگذاری تمپلیت‌ها: {(error as any)?.message || 'خطای ناشناخته'}
        </Alert>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            مدیریت تمپلیت‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateTemplate}
          >
            تمپلیت جدید
          </Button>
        </Box>

        {/* Stats Cards */}
        {stats && (
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary.main" fontWeight="bold">
                    {stats?.total_templates || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل تمپلیت‌ها
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main" fontWeight="bold">
                    {stats?.published_templates || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    منتشر شده
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main" fontWeight="bold">
                    {stats?.draft_templates || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    پیش‌نویس
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main" fontWeight="bold">
                    {stats?.average_price ? stats.average_price.toLocaleString() : '0'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    میانگین قیمت (تومان)
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Search and Filters */}
        <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="جستجو در تمپلیت‌ها..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={statusFilter}
                  label="وضعیت"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="">همه</MenuItem>
                  <MenuItem value="published">منتشر شده</MenuItem>
                  <MenuItem value="draft">پیش‌نویس</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>مرتب‌سازی</InputLabel>
                <Select
                  value={sortBy}
                  label="مرتب‌سازی"
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <MenuItem value="newest">جدیدترین</MenuItem>
                  <MenuItem value="oldest">قدیمی‌ترین</MenuItem>
                  <MenuItem value="title">عنوان</MenuItem>
                  <MenuItem value="price">قیمت</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
              >
                {viewMode === 'grid' ? 'جدول' : 'کارت'}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Templates Grid/Table */}
        {viewMode === 'grid' ? (
          <Grid container spacing={3}>
            {templates.map((template) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={template.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={template.preview}
                    alt={template.title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h2" gutterBottom>
                      {template.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {template.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Chip
                        label={getStatusLabel(template.is_published)}
                        color={getStatusColor(template.is_published) as any}
                        size="small"
                      />
                      <Typography variant="h6" color="primary">
                        {template.base_price.toLocaleString()} تومان
                      </Typography>
                    </Box>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      startIcon={<ViewIcon />}
                      onClick={() => handleViewTemplate(template)}
                    >
                      مشاهده
                    </Button>
                    <Button
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => handleEditTemplate(template)}
                    >
                      ویرایش
                    </Button>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, template)}
                    >
                      <MoreIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>تصویر</TableCell>
                  <TableCell>عنوان</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>قیمت</TableCell>
                  <TableCell>تاریخ ایجاد</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell>
                      <img
                        src={template.preview}
                        alt={template.title}
                        style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">{template.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {template.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(template.is_published)}
                        color={getStatusColor(template.is_published) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {template.base_price.toLocaleString()} تومان
                    </TableCell>
                    <TableCell>
                      {new Date(template.created_at).toLocaleDateString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleViewTemplate(template)}
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleEditTemplate(template)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, template)}
                      >
                        <MoreIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Pagination */}
        {totalCount > pageSize && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination
              count={Math.ceil(totalCount / pageSize)}
              page={page}
              onChange={(_, value) => setPage(value)}
              color="primary"
            />
          </Box>
        )}

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => selectedTemplate && handleViewTemplate(selectedTemplate)}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          <MenuItem onClick={() => selectedTemplate && handleEditTemplate(selectedTemplate)}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
          <MenuItem onClick={() => selectedTemplate && handlePublishTemplate(selectedTemplate)}>
            {selectedTemplate?.is_published ? <UnpublishIcon sx={{ mr: 1 }} /> : <PublishIcon sx={{ mr: 1 }} />}
            {selectedTemplate?.is_published ? 'لغو انتشار' : 'انتشار'}
          </MenuItem>
          <MenuItem onClick={() => selectedTemplate && handleDuplicateTemplate(selectedTemplate)}>
            <DuplicateIcon sx={{ mr: 1 }} />
            کپی
          </MenuItem>
          <MenuItem 
            onClick={() => selectedTemplate && handleDeleteTemplate(selectedTemplate)}
            sx={{ color: 'error.main' }}
          >
            <DeleteIcon sx={{ mr: 1 }} />
            حذف
          </MenuItem>
        </Menu>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
        >
          <DialogTitle>تأیید حذف</DialogTitle>
          <DialogContent>
            <Typography>
              آیا از حذف تمپلیت "{templateToDelete?.title}" اطمینان دارید؟
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>
              لغو
            </Button>
            <Button
              onClick={confirmDelete}
              color="error"
              disabled={deleteTemplateMutation.isPending}
            >
              {deleteTemplateMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default TemplatesPage;
