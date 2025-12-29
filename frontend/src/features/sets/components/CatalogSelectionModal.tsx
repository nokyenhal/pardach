import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  TextField,
  InputAdornment,
  Chip,
  Stack,
  CircularProgress,
  Alert,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
} from '@mui/material';
import {
  Close as CloseIcon,
  Search as SearchIcon,
  Check as CheckIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { designsApi, catalogMetaApi } from '../../../services/api';

interface CatalogSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (design: any) => void;
  availableDesigns?: any[];
}

export const CatalogSelectionModal: React.FC<CatalogSelectionModalProps> = ({
  open,
  onClose,
  onSelect,
  availableDesigns = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDesign, setSelectedDesign] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);

  // Fetch designs
  const { data: designsResponse, isLoading: designsLoading, error: designsError } = useQuery({
    queryKey: ['designs', { search: searchTerm, category: selectedCategory, page, pageSize }],
    queryFn: async () => {
      const response = await designsApi.getDesigns({
        search: searchTerm,
        category: selectedCategory,
        page,
        page_size: pageSize,
      });
      return response.data;
    },
    enabled: open,
  });

  const designs = designsResponse?.results || [];

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => catalogMetaApi.getCategories(),
    enabled: open,
  });

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      setSearchTerm('');
      setSelectedCategory('');
      setSelectedDesign(null);
      setPage(1);
    }
  }, [open]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setPage(1);
  };

  const handleDesignSelect = (design: any) => {
    setSelectedDesign(design);
  };

  const handleConfirm = () => {
    if (selectedDesign) {
      onSelect(selectedDesign);
    }
  };

  const handleClose = () => {
    setSelectedDesign(null);
    onClose();
  };

  const filteredDesigns = designs.filter(design => {
    const matchesSearch = !searchTerm || 
      design.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      design.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      design.tags?.some((tag: { id: string; name: string }) => tag.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = !selectedCategory || 
      design.categories?.some((cat: { id: string; name: string }) => cat.name === selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">انتخاب طرح از کاتالوگ</Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {/* فیلترها */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <TextField
              placeholder="جستجو در طرح‌ها..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1 }}
            />
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>دسته‌بندی</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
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
          </Stack>

          {selectedDesign && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                طرح انتخاب شده: <strong>{(selectedDesign as any).title || (selectedDesign as any).name || 'نامشخص'}</strong>
              </Typography>
            </Alert>
          )}
        </Box>

        {/* نمایش طرح‌ها */}
        {designsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : designsError ? (
          <Alert severity="error">
            خطا در بارگذاری طرح‌ها: {designsError instanceof Error ? designsError.message : 'خطای ناشناخته'}
          </Alert>
        ) : (
          <>
            <Grid container spacing={2}>
              {filteredDesigns.map((design) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={design.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: selectedDesign?.id === design.id ? 2 : 1,
                      borderColor: selectedDesign?.id === design.id ? 'primary.main' : 'divider',
                      '&:hover': {
                        boxShadow: 3,
                      },
                    }}
                    onClick={() => handleDesignSelect(design)}
                  >
                    <CardMedia
                      component="img"
                      height="200"
                      image={design.thumbnail_url || design.preview_url || design.files?.[0]?.file_url || '/api/placeholder/300/200'}
                      alt={design.title}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent>
                      <Typography variant="h6" noWrap>
                        {design.title}
                      </Typography>
                      {design.description && (
                        <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
                          {design.description}
                        </Typography>
                      )}
                      {design.categories && design.categories.length > 0 && (
                        <Box sx={{ mb: 1 }}>
                          {design.categories.slice(0, 2).map((cat: { id: string; name: string }) => (
                            <Chip
                              key={cat.id}
                              label={cat.name}
                              size="small"
                              variant="outlined"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          ))}
                        </Box>
                      )}
                      {design.tags && design.tags.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {design.tags.slice(0, 3).map((tag: { id: string; name: string }) => (
                            <Chip
                              key={tag.id}
                              label={tag.name}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                          {design.tags.length > 3 && (
                            <Chip
                              label={`+${design.tags.length - 3}`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Box>
                      )}
                    </CardContent>
                    <CardActions>
                      {selectedDesign?.id === design.id && (
                        <Button
                          startIcon={<CheckIcon />}
                          color="primary"
                          size="small"
                          fullWidth
                        >
                          انتخاب شده
                        </Button>
                      )}
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {filteredDesigns.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  هیچ طرحی یافت نشد
                </Typography>
              </Box>
            )}

            {/* صفحه‌بندی */}
            {filteredDesigns.length > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Pagination
                  count={Math.ceil(filteredDesigns.length / pageSize)}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                />
              </Box>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          انصراف
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={!selectedDesign}
          startIcon={<CheckIcon />}
        >
          انتخاب طرح
        </Button>
      </DialogActions>
    </Dialog>
  );
};
