import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Stack,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useSizes } from '../hooks/useSizes';
import { SizesTable } from './SizesTable';
import { SizesGrid } from './SizesGrid';
import { SizesFilters } from './SizesFilters';
import { TableSkeleton, EmptyState } from '../../../shared/components/common';

export const SizesPage: React.FC = () => {
  const {
    sizes,
    presets,
    loading,
    error,
    sizesStats,
    recentSizes,
    sizesByCategory,
    topCategories,
  } = useSizes();

  // Local state
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    window.location.reload();
  }, []);

  // Handle add size
  const handleAddSize = useCallback(() => {
    console.log('Add size');
  }, []);

  // Get filtered and sorted sizes
  const filteredSizes = useMemo(() => {
    let filtered = sizes;

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(size => 
        size.name?.toLowerCase().includes(term) ||
        size.description?.toLowerCase().includes(term) ||
        size.category?.toLowerCase().includes(term)
      );
    }

    // Apply category filter
    if (filterCategory) {
      filtered = filtered.filter(size => size.category === filterCategory);
    }

    // Apply sorting
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'category':
        filtered.sort((a, b) => a.category.localeCompare(b.category));
        break;
      default:
        break;
    }

    return filtered;
  }, [sizes, searchTerm, filterCategory, sortBy]);

  // Get paginated sizes
  const paginatedSizes = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSizes.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSizes, currentPage, itemsPerPage]);

  // Get unique categories for filter
  const availableCategories = useMemo(() => {
    const categories = [...new Set(sizes.map((s: any) => s.category).filter(Boolean))] as string[];
    return categories.sort();
  }, [sizes]);

  // Handle size selection for bulk actions
  const handleSizeSelection = useCallback((sizeId: string) => {
    setSelectedSizes(prev => 
      prev.includes(sizeId) 
        ? prev.filter(id => id !== sizeId)
        : [...prev, sizeId]
    );
  }, []);

  // Handle select all sizes
  const handleSelectAll = useCallback(() => {
    if (selectedSizes.length === paginatedSizes.length) {
      setSelectedSizes([]);
    } else {
      setSelectedSizes(paginatedSizes.map(s => s.id));
    }
  }, [selectedSizes.length, paginatedSizes]);

  // Loading state
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <TableSkeleton rows={8} columns={5} />
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <EmptyState
          type="error"
          title="خطا در بارگذاری سایزها"
          message={(error as any)?.message || 'خطای ناشناخته'}
          actionLabel="تلاش مجدد"
          onAction={handleRefresh}
        />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with Statistics */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="h4" component="h1" fontWeight="bold">
                مدیریت سایزها
              </Typography>
              <Chip 
                label={`${sizesStats.total} سایز`} 
                color="primary" 
                variant="outlined"
              />
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                size="small"
              >
                بروزرسانی
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddSize}
                sx={{ borderRadius: 2 }}
              >
                سایز جدید
              </Button>
            </Stack>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main" fontWeight="bold">
                  {sizesStats.total}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  کل سایزها
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  {sizesStats.uniqueCategories}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  دسته‌بندی‌ها
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main" fontWeight="bold">
                  {sizesStats.activeSizes}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  سایزهای فعال
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  {sizesStats.recentSizes}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  سایزهای جدید این هفته
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Filters */}
      <SizesFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterCategory={filterCategory}
        onCategoryChange={setFilterCategory}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
        availableCategories={availableCategories}
        onClearFilters={() => {
          setSearchTerm('');
          setFilterCategory('');
          setSortBy('newest');
        }}
      />

      {/* View Mode Toggle and Stats */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {filteredSizes.length} سایز از {sizesStats.total} سایز
          </Typography>
          {selectedSizes.length > 0 && (
            <Chip 
              label={`${selectedSizes.length} انتخاب شده`} 
              color="primary" 
              onDelete={() => setSelectedSizes([])}
            />
          )}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant={viewMode === 'table' ? 'contained' : 'outlined'}
            onClick={() => setViewMode('table')}
            size="small"
          >
            جدول
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'contained' : 'outlined'}
            onClick={() => setViewMode('grid')}
            size="small"
          >
            کارت
          </Button>
        </Stack>
      </Box>

      {/* Sizes Display */}
      <Card>
        <CardContent>
          {filteredSizes.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                هیچ سایز یافت نشد
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {searchTerm || filterCategory 
                  ? 'لطفاً فیلترهای جستجو را تغییر دهید'
                  : 'برای شروع، سایز جدید اضافه کنید'
                }
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddSize}
              >
                اضافه کردن سایز جدید
              </Button>
            </Box>
          ) : (
            <>
              {/* Table View */}
              {viewMode === 'table' && (
                <SizesTable
                  sizes={paginatedSizes}
                  selectedSizes={selectedSizes}
                  onSizeSelection={handleSizeSelection}
                  onSelectAll={handleSelectAll}
                />
              )}

              {/* Grid View */}
              {viewMode === 'grid' && (
                <SizesGrid
                  sizes={paginatedSizes}
                  selectedSizes={selectedSizes}
                  onSizeSelection={handleSizeSelection}
                />
              )}

              {/* Pagination */}
              {filteredSizes.length > itemsPerPage && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  {/* Pagination component would go here */}
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};
