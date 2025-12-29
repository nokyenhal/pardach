import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  Pagination,
  Tooltip,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import { DesignListSkeleton, EmptyState } from '../../../shared/components/common';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { designsApi } from '../../../services/api/designs';
import { catalogMetaApi } from '../../../services/api/catalog-meta';
import { MainLayout } from '../../../app/layout/MainLayout';
import { MobileLayout } from '../../../app/layout/MobileLayout';
import { useCatalogPermissions } from '../../../hooks/useCatalogPermissions';
import { MobileCatalogView } from '../components/MobileCatalogView';
import { useAuth } from '../../../contexts/AuthContext';
import { useMediaQuery, useTheme } from '@mui/material';

interface Design {
  id: string;
  title: string;
  description?: string;
  design_type: string;
  status: string;
  thumbnail_url?: string;
  created_at: string;
  updated_at: string;
  views_count: number;
  downloads_count: number;
  is_featured: boolean;
  is_archived: boolean;
  tags: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
  families: Array<{ id: string; name: string }>;
  created_by: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
}

interface DesignFilters {
  search: string;
  category: string;
  family: string;
  design_type: string;
  status: string;
  tags: string[];
  is_featured: boolean | null;
  is_archived: boolean | null;
}

const DesignListPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const catalogPermissions = useCatalogPermissions();
  const { hasRole } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isCustomer = hasRole('customer');
  const [activeTab, setActiveTab] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [selectedDesigns, setSelectedDesigns] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filters state
  const [filters, setFilters] = useState<DesignFilters>({
    search: '',
    category: '',
    family: '',
    design_type: '',
    status: '',
    tags: [],
    is_featured: null,
    is_archived: null,
  });

  // Fetch designs data
  const { data: designsData, isLoading, error } = useQuery({
    queryKey: ['designs', { ...filters, page, page_size: pageSize }],
    queryFn: () => designsApi.getDesigns({
      search: filters.search || undefined,
      category: filters.category || undefined,
      family: filters.family || undefined,
      design_type: filters.design_type || undefined,
      status: filters.status || undefined,
      tags: filters.tags.length > 0 ? filters.tags : undefined,
      is_featured: filters.is_featured,
      is_archived: filters.is_archived,
      page,
      page_size: pageSize,
    }),
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: catalogMetaApi.getCategories,
  });

  // Fetch families
  const { data: families = [] } = useQuery({
    queryKey: ['families'],
    queryFn: catalogMetaApi.getFamilies,
  });

  // Fetch tags
  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: catalogMetaApi.getTags,
  });

  const designs = Array.isArray((designsData as any)?.data?.results) ? (designsData as any).data.results : (Array.isArray((designsData as any)?.data) ? (designsData as any).data : []);
  const totalCount = (designsData as any)?.data?.count || (designsData as any)?.count || 0;

  // Delete design mutation
  const deleteDesignMutation = useMutation({
    mutationFn: (designId: string) => designsApi.deleteDesign(designId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      setAnchorEl(null);
      setSelectedDesign(null);
    },
  });

  // Toggle featured mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: ({ designId, isFeatured }: { designId: string; isFeatured: boolean }) => {
      const formData = new FormData();
      formData.append('is_featured', isFeatured.toString());
      return designsApi.updateDesign(designId, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
    },
  });

  // Toggle archived mutation
  const toggleArchivedMutation = useMutation({
    mutationFn: ({ designId, isArchived }: { designId: string; isArchived: boolean }) => {
      const formData = new FormData();
      formData.append('is_archived', isArchived.toString());
      return designsApi.updateDesign(designId, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
    },
  });

  // Bulk operations
  const bulkDeleteMutation = useMutation({
    mutationFn: (designIds: string[]) => designsApi.bulkDelete(designIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      setSelectedDesigns([]);
    },
  });

  const bulkArchiveMutation = useMutation({
    mutationFn: ({ designIds, isArchived }: { designIds: string[]; isArchived: boolean }) =>
      designsApi.bulkUpdate(designIds, { is_archived: isArchived }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      setSelectedDesigns([]);
    },
  });

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, designId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedDesign(designId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDesign(null);
  };

  const handleViewDesign = () => {
    if (selectedDesign) {
      navigate(`/catalog/${selectedDesign}`);
    }
    handleMenuClose();
  };

  const handleEditDesign = () => {
    if (selectedDesign) {
      navigate(`/catalog/${selectedDesign}/edit`);
    }
    handleMenuClose();
  };

  const handleDeleteDesign = () => {
    if (selectedDesign) {
      deleteDesignMutation.mutate(selectedDesign);
    }
  };

  const handleToggleFeatured = (designId: string, isFeatured: boolean) => {
    toggleFeaturedMutation.mutate({ designId, isFeatured });
  };

  const handleToggleArchived = (designId: string, isArchived: boolean) => {
    toggleArchivedMutation.mutate({ designId, isArchived });
  };

  const handleSelectDesign = (designId: string) => {
    setSelectedDesigns(prev =>
      prev.includes(designId)
        ? prev.filter(id => id !== designId)
        : [...prev, designId]
    );
  };

  const handleSelectAll = () => {
    setSelectedDesigns(
      selectedDesigns.length === designs.length
        ? []
        : designs.map(design => design.id)
    );
  };

  const handleBulkDelete = () => {
    if (selectedDesigns.length > 0) {
      bulkDeleteMutation.mutate(selectedDesigns);
    }
  };

  const handleBulkArchive = (isArchived: boolean) => {
    if (selectedDesigns.length > 0) {
      bulkArchiveMutation.mutate({ designIds: selectedDesigns, isArchived });
    }
  };

  const handleFilterChange = (key: keyof DesignFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      family: '',
      design_type: '',
      status: '',
      tags: [],
      is_featured: null,
      is_archived: null,
    });
    setPage(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'draft': return 'warning';
      case 'archived': return 'default';
      default: return 'primary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'فعال';
      case 'draft': return 'پیش‌نویس';
      case 'archived': return 'آرشیو شده';
      default: return status;
    }
  };

  const getDesignTypeText = (type: string) => {
    switch (type) {
      case 'pattern': return 'الگو';
      case 'template': return 'قالب';
      case 'decoration': return 'تزئین';
      case 'border': return 'حاشیه';
      default: return type;
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <Box sx={{ p: 3 }}>
          <DesignListSkeleton count={12} />
        </Box>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Box sx={{ p: 3 }}>
          <EmptyState
            type="error"
            title="خطا در بارگذاری طرح‌ها"
            message={error instanceof Error ? error.message : 'خطای ناشناخته'}
            actionLabel="تلاش مجدد"
            onAction={() => window.location.reload()}
          />
        </Box>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1">
            مدیریت طرح‌ها
          </Typography>
          <Box display="flex" gap={2}>
            {catalogPermissions.canBulkUpload && (
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                onClick={() => navigate('/catalog/upload')}
              >
                آپلود انبوه
              </Button>
            )}
            {catalogPermissions.canCreate && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/catalog/create')}
              >
                افزودن طرح
              </Button>
            )}
          </Box>
        </Box>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="همه طرح‌ها" />
            <Tab label="فعال" />
            <Tab label="پیش‌نویس" />
            <Tab label="آرشیو شده" />
            <Tab label="نشان‌شده" />
          </Tabs>
        </Paper>

        {/* Search and Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box display="flex" gap={2} flexWrap="wrap" alignItems="center" mb={2}>
            <TextField
              placeholder="جستجو در عنوان، توضیحات یا تگ‌ها..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 300 }}
            />
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
            >
              فیلترها
            </Button>
            <Button
              variant="text"
              onClick={clearFilters}
            >
              پاک کردن فیلترها
            </Button>
          </Box>

          {/* Advanced Filters */}
          {showFilters && (
            <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>دسته‌بندی</InputLabel>
                <Select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  label="دسته‌بندی"
                >
                  <MenuItem value="">همه دسته‌ها</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.name}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>خانواده</InputLabel>
                <Select
                  value={filters.family}
                  onChange={(e) => handleFilterChange('family', e.target.value)}
                  label="خانواده"
                >
                  <MenuItem value="">همه خانواده‌ها</MenuItem>
                  {families.map((family) => (
                    <MenuItem key={family.id} value={family.name}>
                      {family.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>نوع طرح</InputLabel>
                <Select
                  value={filters.design_type}
                  onChange={(e) => handleFilterChange('design_type', e.target.value)}
                  label="نوع طرح"
                >
                  <MenuItem value="">همه انواع</MenuItem>
                  <MenuItem value="pattern">الگو</MenuItem>
                  <MenuItem value="template">قالب</MenuItem>
                  <MenuItem value="decoration">تزئین</MenuItem>
                  <MenuItem value="border">حاشیه</MenuItem>
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  label="وضعیت"
                >
                  <MenuItem value="">همه وضعیت‌ها</MenuItem>
                  <MenuItem value="active">فعال</MenuItem>
                  <MenuItem value="draft">پیش‌نویس</MenuItem>
                  <MenuItem value="archived">آرشیو شده</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={filters.is_featured === true}
                    onChange={(e) => handleFilterChange('is_featured', e.target.checked ? true : null)}
                  />
                }
                label="فقط نشان‌شده‌ها"
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={filters.is_archived === true}
                    onChange={(e) => handleFilterChange('is_archived', e.target.checked ? true : null)}
                  />
                }
                label="فقط آرشیو شده‌ها"
              />
            </Box>
          )}
        </Paper>

        {/* Bulk Actions */}
        {selectedDesigns.length > 0 && (
          <Paper sx={{ p: 2, mb: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
            <Box display="flex" alignItems="center" gap={2}>
              <Typography>
                {selectedDesigns.length} طرح انتخاب شده
              </Typography>
              <Button
                variant="contained"
                color="error"
                size="small"
                onClick={handleBulkDelete}
                disabled={bulkDeleteMutation.isPending}
              >
                حذف
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={() => handleBulkArchive(true)}
                disabled={bulkArchiveMutation.isPending}
              >
                آرشیو
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={() => handleBulkArchive(false)}
                disabled={bulkArchiveMutation.isPending}
              >
                خارج از آرشیو
              </Button>
            </Box>
          </Paper>
        )}

        {/* Mobile Catalog View for Customers */}
        {isMobile && isCustomer ? (
          <MobileCatalogView
            designs={designs.filter(design => catalogPermissions.canAccessDesign(design))}
            isLoading={isLoading}
            error={error}
            onDesignSelect={(designId) => navigate(`/catalog/${designId}`)}
            onDesignAddToOrder={(designId) => {
              // Add to order flow
              navigate(`/orders/new?design=${designId}`);
            }}
            onDesignView={(designId) => navigate(`/catalog/${designId}`)}
          />
        ) : (
          <>
            {/* Designs Grid */}
            <Grid container spacing={3}>
              {designs.filter(design => catalogPermissions.canAccessDesign(design)).map((design: Design) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={design.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ position: 'relative' }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={design.thumbnail_url || '/placeholder-design.png'}
                    alt={design.title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      display: 'flex',
                      gap: 1,
                    }}
                  >
                    {design.is_featured && (
                      <Chip
                        icon={<StarIcon />}
                        label="نشان‌شده"
                        size="small"
                        color="warning"
                      />
                    )}
                    {design.is_archived && (
                      <Chip
                        icon={<ArchiveIcon />}
                        label="آرشیو"
                        size="small"
                        color="default"
                      />
                    )}
                  </Box>
                  <Checkbox
                    checked={selectedDesigns.includes(design.id)}
                    onChange={() => handleSelectDesign(design.id)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      bgcolor: 'background.paper',
                    }}
                  />
                </Box>

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h3" noWrap>
                    {design.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {design.description}
                  </Typography>
                  
                  <Box display="flex" flexWrap="wrap" gap={0.5} mb={1}>
                    <Chip
                      label={getDesignTypeText(design.design_type)}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={getStatusText(design.status)}
                      size="small"
                      color={getStatusColor(design.status)}
                    />
                  </Box>

                  <Box display="flex" flexWrap="wrap" gap={0.5} mb={1}>
                    {design.tags.slice(0, 2).map((tag) => (
                      <Chip
                        key={tag.id}
                        label={tag.name}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                    {design.tags.length > 2 && (
                      <Chip
                        label={`+${design.tags.length - 2}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  <Typography variant="caption" color="text.secondary">
                    توسط {design.created_by.first_name} {design.created_by.last_name}
                  </Typography>
                </CardContent>

                <CardActions>
                  <Button
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => navigate(`/catalog/${design.id}`)}
                  >
                    مشاهده
                  </Button>
                  {catalogPermissions.canEditDesign(design) && (
                    <Button
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => navigate(`/catalog/${design.id}/edit`)}
                    >
                      ویرایش
                    </Button>
                  )}
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, design.id)}
                  >
                    <MoreIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

            {/* Pagination */}
            {totalCount > pageSize && (
              <Box display="flex" justifyContent="center" mt={4}>
                <Pagination
                  count={Math.ceil(totalCount / pageSize)}
                  page={page}
                  onChange={(_, newPage) => setPage(newPage)}
                  color="primary"
                />
              </Box>
            )}
          </>
        )}

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewDesign}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          {selectedDesign && catalogPermissions.canEditDesign(designs.find(d => d.id === selectedDesign)) && (
            <MenuItem onClick={handleEditDesign}>
              <EditIcon sx={{ mr: 1 }} />
              ویرایش
            </MenuItem>
          )}
          {selectedDesign && catalogPermissions.canFeatureDesign(designs.find(d => d.id === selectedDesign)) && (
            <MenuItem
              onClick={() => selectedDesign && handleToggleFeatured(selectedDesign, !designs.find(d => d.id === selectedDesign)?.is_featured)}
            >
              {designs.find(d => d.id === selectedDesign)?.is_featured ? (
                <>
                  <StarBorderIcon sx={{ mr: 1 }} />
                  حذف از نشان‌شده‌ها
                </>
              ) : (
                <>
                  <StarIcon sx={{ mr: 1 }} />
                  نشان‌گذاری
                </>
              )}
            </MenuItem>
          )}
          {selectedDesign && catalogPermissions.canArchiveDesign(designs.find(d => d.id === selectedDesign)) && (
            <MenuItem
              onClick={() => selectedDesign && handleToggleArchived(selectedDesign, !designs.find(d => d.id === selectedDesign)?.is_archived)}
            >
              {designs.find(d => d.id === selectedDesign)?.is_archived ? (
                <>
                  <UnarchiveIcon sx={{ mr: 1 }} />
                  خارج از آرشیو
                </>
              ) : (
                <>
                  <ArchiveIcon sx={{ mr: 1 }} />
                  آرشیو
                </>
              )}
            </MenuItem>
          )}
          {selectedDesign && catalogPermissions.canDeleteDesign(designs.find(d => d.id === selectedDesign)) && (
            <MenuItem onClick={handleDeleteDesign} sx={{ color: 'error.main' }}>
              <DeleteIcon sx={{ mr: 1 }} />
              حذف
            </MenuItem>
          )}
        </Menu>
      </Box>
    </MainLayout>
  );
};

export default DesignListPage;
