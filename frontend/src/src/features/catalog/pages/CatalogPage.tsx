import { useState } from 'react';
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
  Skeleton,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { designsApi } from '../../../services/api/designs';
import { catalogMetaApi } from '../../../services/api/catalog-meta';
import { DesignListSkeleton, EmptyState } from '../../../shared/components/common';

// Mock data removed - using real API data

const CatalogPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('همه');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  // Fetch designs data
  const { data: designsData, isLoading: designsLoading, error: designsError } = useQuery({
    queryKey: ['designs', { search: searchTerm, category: selectedCategory }],
    queryFn: () => designsApi.getDesigns({
      search: searchTerm || undefined,
      category: selectedCategory !== 'همه' ? selectedCategory : undefined,
      page_size: 20,
    }),
  });

  const designs = Array.isArray((designsData as any)?.data?.results) ? (designsData as any).data.results : (Array.isArray((designsData as any)?.data) ? (designsData as any).data : []);

  // Fetch categories data
  const { data: categoriesData = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: catalogMetaApi.getCategories,
  });

  const categories = ['همه', ...(Array.isArray(categoriesData) ? categoriesData.map((cat: any) => cat.name || cat) : [])];

  // Fetch featured designs
  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ['designs', 'featured'],
    queryFn: async () => {
      const response = await designsApi.getFeatured(1, 12);
      return (response as any)?.data || response;
    },
  });

  const featuredDesigns = Array.isArray((featuredData as any)?.results) ? (featuredData as any).results : (Array.isArray(featuredData) ? featuredData : []);

  // Fetch archived designs
  const { data: archivedData, isLoading: archivedLoading } = useQuery({
    queryKey: ['designs', 'archived'],
    queryFn: async () => {
      const response = await designsApi.getArchived(1, 20);
      return (response as any)?.data || response;
    },
  });

  const archivedDesigns = Array.isArray((archivedData as any)?.results) ? (archivedData as any).results : (Array.isArray(archivedData) ? archivedData : []);

  // Fetch families
  const { data: families = [], isLoading: familiesLoading } = useQuery({
    queryKey: ['families'],
    queryFn: () => catalogMetaApi.getFamilies(),
  });

  // Fetch tags
  const { data: tagsData = [], isLoading: tagsLoading } = useQuery({
    queryKey: ['tags'],
    queryFn: catalogMetaApi.getTags,
  });

  const tags = Array.isArray(tagsData) ? tagsData : [];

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


  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            کاتالوگ طرح‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/catalog/upload')}
          >
            آپلود طرح جدید
          </Button>
        </Box>

        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="همه طرح‌ها" />
            <Tab label="دسته‌بندی‌ها" />
            <Tab label="برچسب‌ها" />
            <Tab label="نشان‌شده‌ها" />
            <Tab label="آرشیو‌شده‌ها" />
            <Tab label="خانواده‌ها" />
          </Tabs>
        </Paper>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              placeholder="جستجو در طرح‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1, minWidth: 200 }}
            />
            <TextField
              select
              label="دسته‌بندی"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
            >
              فیلتر پیشرفته
            </Button>
          </Box>
        </Paper>

        {activeTab === 0 && (
          <>
            {designsLoading ? (
              <Box sx={{ p: 3 }}>
                <DesignListSkeleton count={12} />
              </Box>
            ) : designsError ? (
              <Box sx={{ p: 3 }}>
                <EmptyState
                  type="error"
                  title="خطا در بارگذاری طرح‌ها"
                  message={designsError instanceof Error ? designsError.message : 'خطای ناشناخته'}
                  actionLabel="تلاش مجدد"
                  onAction={() => window.location.reload()}
                />
              </Box>
            ) : designs.length === 0 ? (
              <EmptyState
                type="no-results"
                title="هیچ طرحی یافت نشد"
                message="با فیلترهای انتخابی شما هیچ طرحی یافت نشد."
              />
            ) : (
              <Grid container spacing={3}>
                {designs.map((design) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={design.id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={design.thumbnail || '/placeholder-design.jpg'}
                        alt={design.title}
                        sx={{ objectFit: 'cover' }}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="h2" gutterBottom>
                          {design.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {design.description}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                          {design.tags?.slice(0, 3).map((tag) => (
                            <Chip key={tag} label={tag} size="small" />
                          ))}
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            {design.file_size} KB
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {design.color_mode}
                          </Typography>
                        </Box>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'space-between' }}>
                        <Typography variant="h6" color="primary">
                          {design.price?.toLocaleString()} تومان
                        </Typography>
                        <Box>
                          <IconButton size="small" onClick={() => navigate(`/catalog/designs/${design.id}`)}>
                            <ViewIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DownloadIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={(e) => handleMenuOpen(e, design.id)}
                          >
                            <MoreIcon />
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </>
        )}

        {activeTab === 1 && (
          <Grid container spacing={3}>
            {categoriesData.map((category) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={category.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" component="h2">
                      {category.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {category.description}
                    </Typography>
                    <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                      {(category as any).usageCount || (category as any).designs_count || 0} طرح
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {activeTab === 2 && (
          <Grid container spacing={3}>
            {tagsLoading ? (
              Array.from({ length: 8 }).map((_, index) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                  <Card>
                    <CardContent>
                      <Skeleton variant="text" width="60%" height={32} />
                      <Skeleton variant="text" width="80%" />
                      <Skeleton variant="text" width="40%" />
                    </CardContent>
                  </Card>
                </Grid>
              ))
            ) : tags.length === 0 ? (
              <EmptyState
                type="empty"
                title="هیچ برچسبی یافت نشد"
                message="هنوز برچسبی ایجاد نشده است."
              />
            ) : (
              tags.map((tag: any) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={tag.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" component="h2">
                        {tag.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {tag.description || 'بدون توضیحات'}
                      </Typography>
                      <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                        {(tag as any).designs_count || 0} استفاده
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            )}
          </Grid>
        )}

        {activeTab === 3 && (
          <>
            {featuredLoading ? (
              <Box sx={{ p: 3 }}>
                <DesignListSkeleton count={8} />
              </Box>
            ) : featuredDesigns.length === 0 ? (
              <EmptyState
                type="empty"
                title="هیچ طرح ویژه‌ای وجود ندارد"
                message="هنوز طرحی به عنوان ویژه علامت‌گذاری نشده است."
              />
            ) : (
              <Grid container spacing={3}>
                {featuredDesigns.map((design) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={design.id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={design.thumbnail || '/placeholder-design.jpg'}
                        alt={design.title}
                        sx={{ objectFit: 'cover' }}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="h2" gutterBottom>
                          {design.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {design.description}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                          {design.tags?.slice(0, 3).map((tag) => (
                            <Chip key={tag} label={tag} size="small" />
                          ))}
                        </Box>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'space-between' }}>
                        <Typography variant="h6" color="primary">
                          {design.price?.toLocaleString()} تومان
                        </Typography>
                        <Box>
                          <IconButton size="small" onClick={() => navigate(`/catalog/designs/${design.id}`)}>
                            <ViewIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DownloadIcon />
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </>
        )}

        {activeTab === 4 && (
          <>
            {archivedLoading ? (
              <Box sx={{ p: 3 }}>
                <DesignListSkeleton count={8} />
              </Box>
            ) : archivedDesigns.length === 0 ? (
              <EmptyState
                type="empty"
                title="هیچ طرح آرشیو شده‌ای وجود ندارد"
                message="هنوز طرحی آرشیو نشده است."
              />
            ) : (
              <Grid container spacing={3}>
                {archivedDesigns.map((design) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={design.id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={design.thumbnail || '/placeholder-design.jpg'}
                        alt={design.title}
                        sx={{ objectFit: 'cover' }}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="h2" gutterBottom>
                          {design.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {design.description}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                          {design.tags?.slice(0, 3).map((tag) => (
                            <Chip key={tag} label={tag} size="small" />
                          ))}
                        </Box>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'space-between' }}>
                        <Typography variant="h6" color="primary">
                          {design.price?.toLocaleString()} تومان
                        </Typography>
                        <Box>
                          <IconButton size="small" onClick={() => navigate(`/catalog/designs/${design.id}`)}>
                            <ViewIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DownloadIcon />
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </>
        )}

        {activeTab === 5 && (
          <>
            {familiesLoading ? (
              <Box sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                      <Card>
                        <CardContent>
                          <Skeleton variant="text" width="60%" height={32} />
                          <Skeleton variant="text" width="80%" />
                          <Skeleton variant="text" width="40%" />
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ) : families.length === 0 ? (
              <EmptyState
                type="empty"
                title="هیچ خانواده‌ای وجود ندارد"
                message="هنوز خانواده‌ای ایجاد نشده است."
              />
            ) : (
              <Grid container spacing={3}>
                {families.map((family) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={family.id}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" component="h2">
                          {family.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {family.description}
                        </Typography>
                        <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                          {(family as any).designCount || (family as any).designs_count || 0} طرح
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewDesign}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          <MenuItem onClick={handleEditDesign}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <DeleteIcon sx={{ mr: 1 }} />
            حذف
          </MenuItem>
        </Menu>
      </Box>
    </MainLayout>
  );
};

export default CatalogPage;