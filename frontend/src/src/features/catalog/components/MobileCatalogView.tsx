import React, { useState, useRef } from 'react';
import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Menu,
  Fab,
  Alert,
  CircularProgress,
  Skeleton,
  Paper,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  CloudUpload as UploadIcon,
  Add as AddIcon,
  MoreVert as MoreIcon,
  Close as CloseIcon,
  Check as CheckIcon,
  PhotoCamera as CameraIcon,
  PhotoLibrary as GalleryIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface Design {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  category?: string;
  tags?: string[];
  color?: string;
  price?: number;
  is_featured?: boolean;
  created_at?: string;
}

interface MobileCatalogViewProps {
  designs: Design[];
  isLoading?: boolean;
  error?: any;
  onDesignSelect?: (designId: string) => void;
  onDesignAddToOrder?: (designId: string) => void;
  onDesignView?: (designId: string) => void;
}

interface FilterOptions {
  category: string;
  dominantColor: string;
  sortBy: 'newest' | 'popular' | 'oldest' | 'name';
}

export const MobileCatalogView: React.FC<MobileCatalogViewProps> = ({
  designs = [],
  isLoading = false,
  error,
  onDesignSelect,
  onDesignAddToOrder,
  onDesignView,
}) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    category: '',
    dominantColor: '',
    sortBy: 'newest',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Extract unique categories and colors
  const categories = Array.from(new Set(designs.map(d => d.category).filter(Boolean))) as string[];
  const colors = Array.from(new Set(designs.map(d => d.color).filter(Boolean))) as string[];

  // Filter and sort designs
  const filteredDesigns = React.useMemo(() => {
    let filtered = designs;

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(d =>
        d.title.toLowerCase().includes(term) ||
        d.description?.toLowerCase().includes(term) ||
        d.tags?.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(d => d.category === filters.category);
    }

    // Color filter
    if (filters.dominantColor) {
      filtered = filtered.filter(d => d.color === filters.dominantColor);
    }

    // Sort
    switch (filters.sortBy) {
      case 'newest':
        filtered = [...filtered].sort((a, b) =>
          new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
        );
        break;
      case 'oldest':
        filtered = [...filtered].sort((a, b) =>
          new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime()
        );
        break;
      case 'popular':
        filtered = [...filtered].sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));
        break;
      case 'name':
        filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title, 'fa'));
        break;
    }

    return filtered;
  }, [designs, searchTerm, filters]);

  const handleLongPress = (designId: string) => {
    setSelectedDesignId(designId);
    // Long press handler - could show context menu
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, designId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedDesignId(designId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDesignId(null);
  };

  const handleAddToOrder = () => {
    if (selectedDesignId && onDesignAddToOrder) {
      onDesignAddToOrder(selectedDesignId);
    }
    handleMenuClose();
  };

  const handleView = () => {
    if (selectedDesignId) {
      if (onDesignView) {
        onDesignView(selectedDesignId);
      } else {
        navigate(`/catalog/${selectedDesignId}`);
      }
    }
    handleMenuClose();
  };

  const handleUploadFromGallery = () => {
    fileInputRef.current?.click();
  };

  const handleUploadFromCamera = () => {
    cameraInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // TODO: Handle file upload
      navigate('/catalog/upload', { state: { file } });
    }
    setUploadDialogOpen(false);
  };

  const hasActiveFilters = filters.category || filters.dominantColor || filters.sortBy !== 'newest';

  if (error) {
    return (
      <Alert severity="error">
        خطا در بارگذاری طرح‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Search and Filter Bar */}
      <Paper sx={{ p: 2, mb: 2, position: 'sticky', top: 0, zIndex: 10 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
          <TextField
            placeholder="جستجو در طرح‌ها..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            fullWidth
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <IconButton
            onClick={() => setFilterDrawerOpen(true)}
            color={hasActiveFilters ? 'primary' : 'default'}
            sx={{ border: hasActiveFilters ? 2 : 1, borderColor: 'divider' }}
          >
            <FilterIcon />
          </IconButton>
        </Box>

        {hasActiveFilters && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
            {filters.category && (
              <Chip
                label={`دسته: ${filters.category}`}
                size="small"
                onDelete={() => setFilters({ ...filters, category: '' })}
              />
            )}
            {filters.dominantColor && (
              <Chip
                label={`رنگ: ${filters.dominantColor}`}
                size="small"
                onDelete={() => setFilters({ ...filters, dominantColor: '' })}
              />
            )}
            {filters.sortBy !== 'newest' && (
              <Chip
                label={`مرتب‌سازی: ${filters.sortBy === 'popular' ? 'محبوب‌ترین' : filters.sortBy === 'oldest' ? 'قدیمی‌ترین' : 'نام'}`}
                size="small"
                onDelete={() => setFilters({ ...filters, sortBy: 'newest' })}
              />
            )}
          </Box>
        )}
      </Paper>

      {/* Designs Grid - 2 columns on mobile */}
      {isLoading ? (
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={6} key={i}>
              <Card>
                <Skeleton variant="rectangular" height={200} />
                <CardContent>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredDesigns.length === 0 ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body1" gutterBottom>
            طرحی پیدا نشد
          </Typography>
          <Typography variant="body2">
            فیلتر را تغییر دهید یا طرح خود را آپلود کنید
          </Typography>
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            onClick={() => setUploadDialogOpen(true)}
            sx={{ mt: 2 }}
          >
            آپلود طرح
          </Button>
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {filteredDesigns.map((design) => (
            <Grid item xs={6} key={design.id}>
              <Card
                sx={{
                  cursor: 'pointer',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'scale(1.02)',
                  },
                }}
                onClick={() => {
                  if (onDesignSelect) {
                    onDesignSelect(design.id);
                  } else {
                    handleView();
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  handleMenuOpen(e, design.id);
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={design.thumbnail || '/placeholder-design.jpg'}
                    alt={design.title}
                    sx={{ objectFit: 'cover' }}
                    loading="lazy"
                  />
                  {design.is_featured && (
                    <Chip
                      icon={<StarIcon />}
                      label="ویژه"
                      size="small"
                      color="warning"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                      }}
                    />
                  )}
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 1.5 }}>
                  <Typography variant="subtitle2" gutterBottom noWrap>
                    {design.title}
                  </Typography>
                  {design.category && (
                    <Chip
                      label={design.category}
                      size="small"
                      sx={{ mb: 0.5, height: 20 }}
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Upload FAB */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 80,
          right: 16,
          zIndex: 1000,
        }}
        onClick={() => setUploadDialogOpen(true)}
      >
        <UploadIcon />
      </Fab>

      {/* Filter Drawer */}
      <Drawer
        anchor="bottom"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        PaperProps={{
          sx: { maxHeight: '80vh' },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">فیلترها</Typography>
            <IconButton onClick={() => setFilterDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>دسته</InputLabel>
            <Select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              label="دسته"
            >
              <MenuItem value="">همه</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>رنگ غالب</InputLabel>
            <Select
              value={filters.dominantColor}
              onChange={(e) => setFilters({ ...filters, dominantColor: e.target.value })}
              label="رنگ غالب"
            >
              <MenuItem value="">همه</MenuItem>
              {colors.map((color) => (
                <MenuItem key={color} value={color}>
                  {color}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>مرتب‌سازی</InputLabel>
            <Select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
              label="مرتب‌سازی"
            >
              <MenuItem value="newest">جدیدترین</MenuItem>
              <MenuItem value="popular">محبوب‌ترین</MenuItem>
              <MenuItem value="oldest">قدیمی‌ترین</MenuItem>
              <MenuItem value="name">نام (الف-ی)</MenuItem>
            </Select>
          </FormControl>

          <Button
            fullWidth
            variant="contained"
            onClick={() => setFilterDrawerOpen(false)}
            sx={{ mt: 2 }}
          >
            اعمال فیلترها
          </Button>
        </Box>
      </Drawer>

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>آپلود طرح</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <UploadIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" gutterBottom>
              انتخاب منبع تصویر
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              برای بهترین کیفیت چاپ، تصویر با عرض بالای 2000px انتخاب کنید. فرمت‌های مجاز: JPG, PNG.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
              <Button
                variant="outlined"
                size="large"
                startIcon={<GalleryIcon />}
                onClick={handleUploadFromGallery}
                fullWidth
              >
                گالری
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<CameraIcon />}
                onClick={handleUploadFromCamera}
                fullWidth
              >
                دوربین
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>انصراف</Button>
        </DialogActions>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleView}>
          مشاهده جزئیات
        </MenuItem>
        <MenuItem onClick={handleAddToOrder}>
          افزودن به سفارش
        </MenuItem>
      </Menu>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
    </Box>
  );
};

