import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Upload as UploadIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Book as BookIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useCatalog } from '../hooks/useCatalog';
import { CatalogGrid } from './CatalogGrid';
import { CatalogFiltersComponent } from './CatalogFilters';

export const CatalogPage: React.FC = () => {
  const {
    designs,
    families,
    loading,
    error,
    selectedDesigns,
    setSelectedDesigns,
    filters,
    sortBy,
    gridDensity,
    addDesign,
    updateDesign,
    deleteDesign,
    selectDesign,
    selectAllDesigns,
    deselectAllDesigns,
    updateFilters,
    clearFilters,
    setSortBy,
    setGridDensity,
    filteredDesigns,
    catalogStats,
    uniqueTypes,
    uniqueStatuses,
    allTags,
  } = useCatalog();

  // Local state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  // Event handlers
  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, item: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedItem(item);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedItem(null);
  };

  const handleSelectItem = useCallback((itemId: string) => {
    selectDesign(itemId);
  }, [selectDesign]);

  const handleViewItem = useCallback((item: any) => {
    setSelectedItem(item);
    setOpenDialog(true);
  }, []);

  const handleEditItem = useCallback(() => {
    setOpenEditModal(true);
    handleMenuClose();
  }, []);

  const handleDeleteItem = useCallback(async () => {
    if (selectedItem) {
      const confirmed = window.confirm(`آیا مطمئن هستید که می‌خواهید طرح "${selectedItem.name || selectedItem.code}" را حذف کنید؟`);
      
      if (confirmed) {
        try {
          await deleteDesign(selectedItem.id);
        } catch (error) {
          console.error('❌ Error deleting design:', error);
        }
      }
    }
    handleMenuClose();
  }, [selectedItem, deleteDesign]);

  const handleDeleteSelected = useCallback(async () => {
    if (selectedDesigns.length === 0) {
      return;
    }
    
    const confirmed = window.confirm(
      `آیا مطمئن هستید که می‌خواهید ${selectedDesigns.length} طرح را حذف کنید؟`
    );
    
    if (confirmed) {
      try {
        // Delete each selected design
        for (const designId of selectedDesigns) {
          deleteDesign(designId);
        }
      } catch (error) {
        console.error('❌ Error deleting selected designs:', error);
      }
    }
  }, [selectedDesigns, deleteDesign]);



  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'new':
        return 'info';
      case 'labeled':
        return 'warning';
      case 'registered':
        return 'success';
      case 'family-linked':
        return 'primary';
      default:
        return 'default';
    }
  }, []);

  const getStatusText = useCallback((status: string) => {
    switch (status) {
      case 'new':
        return 'جدید';
      case 'labeled':
        return 'برچسب‌گذاری شده';
      case 'registered':
        return 'ثبت شده';
      case 'family-linked':
        return 'متصل به خانواده';
      default:
        return status;
    }
  }, []);

  // Transform designs for display
  const displayDesigns = useMemo(() => {
    const designsArray = Array.isArray(designs) ? designs : [];
    return designsArray.map((design: any) => ({
      id: design.id,
      name: design.name || design.code,
      type: design.type || 'نامشخص',
      status: design.status || 'new',
      tags: design.tags || [],
      family: design.familyName || null,
      familyId: design.familyId || null,
      dimensions: { 
        width: design.fileWidth || design.width || 100, 
        height: design.fileHeight || design.height || 100 
      },
      code: design.code,
      uploadedAt: design.createdAt ? design.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
      svgContent: design.file?.file_data || design.file_data || null,
      hasFamily: !!design.familyId
    }));
  }, [designs]);

  // Transform families for display
  const displayFamilies = useMemo(() => {
    return families.map(family => ({
      id: family.id,
      name: family.name,
      type: (family as any).type || 'نامشخص',
      memberCount: Array.isArray(designs) ? designs.filter((d: any) => d.familyId === family.id).length : 0
    }));
  }, [families, designs]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <LinearProgress sx={{ width: '50%' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="error">
          خطا در بارگذاری کاتالوگ
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {error instanceof Error ? error.message : 'خطای ناشناخته'}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          <BookIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          کاتالوگ طرح‌ها
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            disabled={selectedDesigns.length === 0}
          >
            ویرایش طرح‌ها
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            disabled={selectedDesigns.length === 0}
            onClick={handleDeleteSelected}
          >
            حذف انتخاب‌شده
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <CatalogFiltersComponent
        filters={{...filters, category: '', tags: [], sortBy: sortBy, sortOrder: 'desc'}}
        onFiltersChange={updateFilters}
        onClearFilters={clearFilters}
        viewMode="grid"
        onViewModeChange={() => {}}
        gridDensity={gridDensity}
        onGridDensityChange={setGridDensity}
        totalItems={displayDesigns.length}
        filteredItems={Array.isArray(filteredDesigns) ? filteredDesigns.length : 0}
        selectedItems={selectedDesigns.length}
        onSelectAll={selectAllDesigns}
        onDeselectAll={deselectAllDesigns}
        onRefresh={() => {}}
      />

      {/* Catalog Grid */}
      <CatalogGrid
        filterType="all"
        onOpenFamilyModal={() => {}}
        onOpenBulkEditModal={() => {}}
        onDesignSelection={setSelectedDesigns}
        selectedDesigns={selectedDesigns}
      />

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewItem}>
          <ViewIcon sx={{ mr: 1 }} />
          مشاهده
        </MenuItem>
        <MenuItem onClick={handleEditItem}>
          <EditIcon sx={{ mr: 1 }} />
          ویرایش
        </MenuItem>
        {selectedItem && selectedItem.type !== 'گل' && selectedItem.type !== 'ابزار' && (
          <MenuItem>
            <CheckCircleIcon sx={{ mr: 1 }} />
            اختصاص خانواده
          </MenuItem>
        )}
        <MenuItem onClick={handleDeleteItem} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} />
          حذف
        </MenuItem>
      </Menu>

      {/* Design Details Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          جزئیات طرح {selectedItem?.name}
        </DialogTitle>
        <DialogContent>
          {selectedItem && (
            <Box>
              <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
                <Box
                  sx={{
                    width: 200,
                    height: 200,
                    background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%)',
                    backgroundSize: '20px 20px',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #e0e0e0'
                  }}
                >
                  {selectedItem.svgContent ? (
                    <img
                      src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(selectedItem.svgContent)}`}
                      alt={selectedItem.name}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain'
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#e3f2fd',
                        borderRadius: 1,
                        color: '#1976d2',
                        fontSize: '14px'
                      }}
                    >
                      SVG Preview
                    </Box>
                  )}
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    {selectedItem.name}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    کد: {selectedItem.code}
                  </Typography>
                  <Typography variant="h6" color="primary" fontWeight="bold" sx={{ mb: 2 }}>
                    {selectedItem.type}
                  </Typography>
                  <Chip
                    label={getStatusText(selectedItem.status)}
                    color={getStatusColor(selectedItem.status) as any}
                    sx={{ mb: 2 }}
                  />
                </Box>
              </Box>
              
              <Typography variant="h6" gutterBottom>
                برچسب‌ها
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
                {selectedItem.tags.map((tag: string, index: number) => (
                  <Chip key={index} label={tag} variant="outlined" />
                ))}
              </Box>

              <Typography variant="h6" gutterBottom>
                اطلاعات فنی
              </Typography>
              <Box sx={{ 
                background: 'rgba(0, 0, 0, 0.05)', 
                borderRadius: 1, 
                p: 2 
              }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">اندازه:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {selectedItem.dimensions.width} × {selectedItem.dimensions.height} پیکسل
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">خانواده:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {selectedItem.family || 'بدون خانواده'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">تاریخ بارگذاری:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {selectedItem.uploadedAt}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>
            بستن
          </Button>
          <Button variant="contained" onClick={handleEditItem}>
            ویرایش
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Modal */}
    </Box>
  );
};
