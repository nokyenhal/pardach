import React from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
  Stack,
  Paper,
  Typography,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';

interface SizesFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterCategory: string;
  onCategoryChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (value: number) => void;
  availableCategories: string[];
  onClearFilters: () => void;
}

export const SizesFilters: React.FC<SizesFiltersProps> = ({
  searchTerm,
  onSearchChange,
  filterCategory,
  onCategoryChange,
  sortBy,
  onSortByChange,
  itemsPerPage,
  onItemsPerPageChange,
  availableCategories,
  onClearFilters,
}) => {
  const hasActiveFilters = searchTerm || filterCategory || sortBy !== 'newest';

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <FilterIcon sx={{ mr: 1, color: 'text.secondary' }} />
        <Typography variant="h6" component="h2">
          فیلترها و جستجو
        </Typography>
        {hasActiveFilters && (
          <Chip
            label="فیلتر فعال"
            color="primary"
            size="small"
            sx={{ ml: 2 }}
          />
        )}
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
        {/* Search */}
        <TextField
          fullWidth
          variant="outlined"
          placeholder="جستجو در نام، توضیحات یا دسته‌بندی سایزها..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
          }}
          sx={{ minWidth: 300 }}
        />

        {/* Category Filter */}
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>دسته‌بندی</InputLabel>
          <Select
            value={filterCategory}
            label="دسته‌بندی"
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <MenuItem value="">
              <em>همه دسته‌ها</em>
            </MenuItem>
            {availableCategories.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Sort By */}
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>مرتب‌سازی</InputLabel>
          <Select
            value={sortBy}
            label="مرتب‌سازی"
            onChange={(e) => onSortByChange(e.target.value)}
          >
            <MenuItem value="newest">جدیدترین</MenuItem>
            <MenuItem value="oldest">قدیمی‌ترین</MenuItem>
            <MenuItem value="name">نام (الف-ی)</MenuItem>
            <MenuItem value="category">دسته‌بندی</MenuItem>
          </Select>
        </FormControl>

        {/* Items Per Page */}
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>تعداد در صفحه</InputLabel>
          <Select
            value={itemsPerPage}
            label="تعداد در صفحه"
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="outlined"
            startIcon={<ClearIcon />}
            onClick={onClearFilters}
            color="secondary"
          >
            پاک کردن فیلترها
          </Button>
        )}
      </Stack>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            فیلترهای فعال:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {searchTerm && (
              <Chip
                label={`جستجو: "${searchTerm}"`}
                onDelete={() => onSearchChange('')}
                size="small"
              />
            )}
            {filterCategory && (
              <Chip
                label={`دسته: ${filterCategory}`}
                onDelete={() => onCategoryChange('')}
                size="small"
              />
            )}
            {sortBy !== 'newest' && (
              <Chip
                label={`مرتب‌سازی: ${getSortLabel(sortBy)}`}
                onDelete={() => onSortByChange('newest')}
                size="small"
              />
            )}
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

function getSortLabel(sortBy: string): string {
  switch (sortBy) {
    case 'newest':
      return 'جدیدترین';
    case 'oldest':
      return 'قدیمی‌ترین';
    case 'name':
      return 'نام (الف-ی)';
    case 'category':
      return 'دسته‌بندی';
    default:
      return sortBy;
  }
}
