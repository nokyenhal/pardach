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
import { useSets } from '../hooks/useSets';
import { SetsTable } from './SetsTable';
import { SetsGrid } from './SetsGrid';
import { SetsFilters } from './SetsFilters';

export const SetsPage: React.FC = () => {
  const {
    sets,
    presets,
    loading,
    error,
    setsStats,
    recentSets,
    setsByCategory,
    topCategories,
  } = useSets();

  // Local state
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [selectedSets, setSelectedSets] = useState<string[]>([]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    window.location.reload();
  }, []);

  // Handle add set
  const handleAddSet = useCallback(() => {
    console.log('Add set');
  }, []);

  // Get filtered and sorted sets
  const filteredSets = useMemo(() => {
    let filtered = sets;

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(set => 
        set.name?.toLowerCase().includes(term) ||
        set.description?.toLowerCase().includes(term) ||
        set.category?.toLowerCase().includes(term)
      );
    }

    // Apply category filter
    if (filterCategory) {
      filtered = filtered.filter(set => set.category === filterCategory);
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
  }, [sets, searchTerm, filterCategory, sortBy]);

  // Get paginated sets
  const paginatedSets = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSets.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSets, currentPage, itemsPerPage]);

  // Get unique categories for filter
  const availableCategories = useMemo(() => {
    const categories = [...new Set(sets.map(s => s.category || '').filter(Boolean))] as string[];
    return categories.sort();
  }, [sets]);

  // Handle set selection for bulk actions
  const handleSetSelection = useCallback((setId: string) => {
    setSelectedSets(prev => 
      prev.includes(setId) 
        ? prev.filter(id => id !== setId)
        : [...prev, setId]
    );
  }, []);

  // Handle select all sets
  const handleSelectAll = useCallback(() => {
    if (selectedSets.length === paginatedSets.length) {
      setSelectedSets([]);
    } else {
      setSelectedSets(paginatedSets.map(s => s.id));
    }
  }, [selectedSets.length, paginatedSets]);

  // Loading state
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>در حال بارگذاری ست‌ها...</Typography>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        خطا در بارگذاری ست‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
        <Button onClick={handleRefresh} sx={{ ml: 2 }}>
          <RefreshIcon /> تلاش مجدد
        </Button>
      </Alert>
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
                مدیریت ست‌ها
              </Typography>
              <Chip 
                label={`${setsStats.total} ست`} 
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
                onClick={handleAddSet}
                sx={{ borderRadius: 2 }}
              >
                ست جدید
              </Button>
            </Stack>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main" fontWeight="bold">
                  {setsStats.total}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  کل ست‌ها
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  {setsStats.uniqueCategories}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  دسته‌بندی‌ها
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main" fontWeight="bold">
                  {setsStats.totalFields}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  کل فیلدها
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  {setsStats.recentSets}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  ست‌های جدید این هفته
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Filters */}
      <SetsFilters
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
            {filteredSets.length} ست از {setsStats.total} ست
          </Typography>
          {selectedSets.length > 0 && (
            <Chip 
              label={`${selectedSets.length} انتخاب شده`} 
              color="primary" 
              onDelete={() => setSelectedSets([])}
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

      {/* Sets Display */}
      <Card>
        <CardContent>
          {filteredSets.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                هیچ ست یافت نشد
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {searchTerm || filterCategory 
                  ? 'لطفاً فیلترهای جستجو را تغییر دهید'
                  : 'برای شروع، ست جدید اضافه کنید'
                }
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddSet}
              >
                اضافه کردن ست جدید
              </Button>
            </Box>
          ) : (
            <>
              {/* Table View */}
              {viewMode === 'table' && (
                <SetsTable
                  sets={paginatedSets}
                  selectedSets={selectedSets}
                  onSetSelection={handleSetSelection}
                  onSelectAll={handleSelectAll}
                />
              )}

              {/* Grid View */}
              {viewMode === 'grid' && (
                <SetsGrid
                  sets={paginatedSets}
                  selectedSets={selectedSets}
                  onSetSelection={handleSetSelection}
                />
              )}

              {/* Pagination */}
              {filteredSets.length > itemsPerPage && (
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
