import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Autocomplete,
  Stack,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  GridView as GridViewIcon,
  ViewList as ViewListIcon,
  Sort as SortIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useCatalog } from '../hooks/useCatalog';

export interface CatalogFilters {
  search: string;
  type: string;
  status: string;
  family: string;
  category: string;
  tags: string[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

interface CatalogFiltersProps {
  filters: CatalogFilters;
  onFiltersChange: (filters: Partial<CatalogFilters>) => void;
  onClearFilters: () => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  gridDensity: number;
  onGridDensityChange: (density: number) => void;
  totalItems: number;
  filteredItems: number;
  selectedItems: number;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onRefresh: () => void;
}

export const CatalogFiltersComponent: React.FC<CatalogFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  viewMode,
  onViewModeChange,
  gridDensity,
  onGridDensityChange,
  totalItems,
  filteredItems,
  selectedItems,
  onSelectAll,
  onDeselectAll,
  onRefresh,
}) => {
  const { families, tags, categories = [] } = useCatalog();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Available options
  const designTypes = [
    'گل', 'کپ گل', 'بنک', 'ابزار', 'تک', 'درزی'
  ];

  const designStatuses = [
    'new', 'approved', 'rejected', 'archived'
  ];

  const sortOptions = [
    { value: 'newest', label: 'جدیدترین' },
    { value: 'oldest', label: 'قدیمی‌ترین' },
    { value: 'name', label: 'نام (الف-ی)' },
    { value: 'type', label: 'نوع' },
    { value: 'status', label: 'وضعیت' },
    { value: 'family', label: 'خانواده' },
  ];

  const gridDensityOptions = [
    { value: 2, label: '2 ستون' },
    { value: 3, label: '3 ستون' },
    { value: 4, label: '4 ستون' },
    { value: 6, label: '6 ستون' },
  ];

  const hasActiveFilters = useMemo(() => {
    return filters.search || 
           filters.type || 
           filters.status || 
           filters.family || 
           filters.category || 
           filters.tags.length > 0 ||
           filters.sortBy !== 'newest';
  }, [filters]);

  const handleFilterChange = (field: keyof CatalogFilters, value: any) => {
    onFiltersChange({ [field]: value });
  };

  const handleTagChange = (newTags: string[]) => {
    handleFilterChange('tags', newTags);
  };

  const handleSortChange = (sortBy: string) => {
    handleFilterChange('sortBy', sortBy);
  };

  const handleSortOrderToggle = () => {
    const newOrder = filters.sortOrder === 'asc' ? 'desc' : 'asc';
    handleFilterChange('sortOrder', newOrder);
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterIcon color="primary" />
            <Typography variant="h6">فیلترها و جستجو</Typography>
            {hasActiveFilters && (
              <Chip 
                label="فیلتر فعال" 
                color="primary" 
                size="small" 
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="بروزرسانی">
              <IconButton onClick={onRefresh} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            {hasActiveFilters && (
              <Button
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={onClearFilters}
                size="small"
              >
                پاک کردن فیلترها
              </Button>
            )}
          </Box>
        </Box>

        {/* Basic Filters */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          {/* Search */}
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="جستجو در نام، کد، تگ‌ها..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          {/* Type Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>نوع طرح</InputLabel>
              <Select
                value={filters.type}
                label="نوع طرح"
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <MenuItem value="">همه انواع</MenuItem>
                {designTypes.map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Status Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>وضعیت</InputLabel>
              <Select
                value={filters.status}
                label="وضعیت"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">همه وضعیت‌ها</MenuItem>
                {designStatuses.map(status => (
                  <MenuItem key={status} value={status}>
                    {status === 'new' && 'جدید'}
                    {status === 'approved' && 'تأیید شده'}
                    {status === 'rejected' && 'رد شده'}
                    {status === 'archived' && 'آرشیو شده'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Family Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>خانواده</InputLabel>
              <Select
                value={filters.family}
                label="خانواده"
                onChange={(e) => handleFilterChange('family', e.target.value)}
              >
                <MenuItem value="">همه خانواده‌ها</MenuItem>
                <MenuItem value="no-family">بدون خانواده</MenuItem>
                {families.map(family => (
                  <MenuItem key={family.id} value={family.id}>
                    {family.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Category Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>دسته‌بندی</InputLabel>
              <Select
                value={filters.category}
                label="دسته‌بندی"
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <MenuItem value="">همه دسته‌ها</MenuItem>
                {categories.map(category => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Advanced Filters Toggle */}
        <Box sx={{ mb: 2 }}>
          <Button
            variant="text"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            startIcon={<FilterIcon />}
          >
            {showAdvancedFilters ? 'مخفی کردن فیلترهای پیشرفته' : 'نمایش فیلترهای پیشرفته'}
          </Button>
        </Box>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <Box sx={{ mb: 2 }}>
            <Divider sx={{ mb: 2 }} />
            
            {/* Tags Filter */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                تگ‌ها:
              </Typography>
              <Autocomplete
                multiple
                options={tags.map(tag => tag.name)}
                value={filters.tags}
                onChange={(_, newValue) => handleTagChange(newValue)}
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
                    placeholder="انتخاب تگ‌ها..."
                    variant="outlined"
                  />
                )}
              />
            </Box>

            {/* Sort Options */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth>
                  <InputLabel>مرتب‌سازی بر اساس</InputLabel>
                  <Select
                    value={filters.sortBy}
                    label="مرتب‌سازی بر اساس"
                    onChange={(e) => handleSortChange(e.target.value)}
                  >
                    {sortOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<SortIcon />}
                  onClick={handleSortOrderToggle}
                  sx={{ height: '56px' }}
                >
                  {filters.sortOrder === 'asc' ? 'صعودی' : 'نزولی'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* View Controls and Stats */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          {/* Stats */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary">
              {filteredItems} از {totalItems} طرح
            </Typography>
            {selectedItems > 0 && (
              <Chip 
                label={`${selectedItems} انتخاب شده`} 
                color="primary" 
                onDelete={onDeselectAll}
              />
            )}
          </Box>

          {/* View Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Selection Controls */}
            {filteredItems > 0 && (
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  onClick={onSelectAll}
                  disabled={selectedItems === filteredItems}
                >
                  انتخاب همه
                </Button>
                <Button
                  size="small"
                  onClick={onDeselectAll}
                  disabled={selectedItems === 0}
                >
                  لغو انتخاب
                </Button>
              </Stack>
            )}

            {/* View Mode Toggle */}
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, newMode) => newMode && onViewModeChange(newMode)}
              size="small"
            >
              <ToggleButton value="grid">
                <GridViewIcon />
              </ToggleButton>
              <ToggleButton value="list">
                <ViewListIcon />
              </ToggleButton>
            </ToggleButtonGroup>

            {/* Grid Density (only for grid view) */}
            {viewMode === 'grid' && (
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>تراکم</InputLabel>
                <Select
                  value={gridDensity}
                  label="تراکم"
                  onChange={(e) => onGridDensityChange(Number(e.target.value))}
                >
                  {gridDensityOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </Box>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              فیلترهای فعال:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {filters.search && (
                <Chip
                  label={`جستجو: "${filters.search}"`}
                  onDelete={() => handleFilterChange('search', '')}
                  size="small"
                />
              )}
              {filters.type && (
                <Chip
                  label={`نوع: ${filters.type}`}
                  onDelete={() => handleFilterChange('type', '')}
                  size="small"
                />
              )}
              {filters.status && (
                <Chip
                  label={`وضعیت: ${filters.status}`}
                  onDelete={() => handleFilterChange('status', '')}
                  size="small"
                />
              )}
              {filters.family && (
                <Chip
                  label={`خانواده: ${families.find(f => f.id === filters.family)?.name || filters.family}`}
                  onDelete={() => handleFilterChange('family', '')}
                  size="small"
                />
              )}
              {filters.category && (
                <Chip
                  label={`دسته: ${categories.find(c => c.id === filters.category)?.name || filters.category}`}
                  onDelete={() => handleFilterChange('category', '')}
                  size="small"
                />
              )}
              {filters.tags.map(tag => (
                <Chip
                  key={tag}
                  label={`تگ: ${tag}`}
                  onDelete={() => handleTagChange(filters.tags.filter(t => t !== tag))}
                  size="small"
                />
              ))}
              {filters.sortBy !== 'newest' && (
                <Chip
                  label={`مرتب‌سازی: ${sortOptions.find(s => s.value === filters.sortBy)?.label}`}
                  onDelete={() => handleFilterChange('sortBy', 'newest')}
                  size="small"
                />
              )}
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};