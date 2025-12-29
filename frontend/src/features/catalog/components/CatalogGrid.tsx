import React, { useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Grid,
  Chip,
  Checkbox,
  Button,
  Stack,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
  Upload as UploadIcon,
  Group as GroupIcon,
  Edit as EditIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
} from '@mui/icons-material';
import { useCatalog } from '../hooks/useCatalog';
import { useQuery } from '@tanstack/react-query';
import { designsApi } from '../../../services/api/designs';

export interface Design {
  id: string;
  name: string;
  type: string;
  status: string;
  tags: string[];
  family?: string;
  familyId?: string;
  category?: string;
  dimensions: { width: number; height: number };
  code: string;
  uploadedAt: string;
  svgContent?: string;
  hasFamily: boolean;
  isFavorite?: boolean;
}

interface CatalogGridProps {
  filterType: 'all' | 'family' | 'category' | 'tags' | 'favorites' | 'archive';
  onOpenFamilyModal: () => void;
  onOpenBulkEditModal: () => void;
  onDesignSelection: (designIds: string[]) => void;
  selectedDesigns: string[];
}

export const CatalogGrid: React.FC<CatalogGridProps> = ({
  filterType,
  onOpenFamilyModal,
  onOpenBulkEditModal,
  onDesignSelection,
  selectedDesigns,
}) => {
  const { designs, loading, error } = useCatalog();

  // Fetch featured designs from API
  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ['designs', 'featured'],
    queryFn: async () => {
      const response = await designsApi.getFeatured(1, 100);
      return (response as any)?.data || response;
    },
    enabled: filterType === 'favorites',
  });

  // Fetch archived designs from API
  const { data: archivedData, isLoading: archivedLoading } = useQuery({
    queryKey: ['designs', 'archived'],
    queryFn: async () => {
      const response = await designsApi.getArchived(1, 100);
      return (response as any)?.data || response;
    },
    enabled: filterType === 'archive',
  });

  // Filter designs based on filterType
  const filteredDesigns = useMemo(() => {
    // برای featured و archived از API استفاده می‌کنیم
    if (filterType === 'favorites') {
      const featuredDesigns = Array.isArray((featuredData as any)?.results) 
        ? (featuredData as any).results 
        : (Array.isArray(featuredData) ? featuredData : []);
      return featuredDesigns;
    }
    
    if (filterType === 'archive') {
      const archivedDesigns = Array.isArray((archivedData as any)?.results) 
        ? (archivedData as any).results 
        : (Array.isArray(archivedData) ? archivedData : []);
      return archivedDesigns;
    }

    // برای بقیه از فیلتر محلی استفاده می‌کنیم
    const designsArray = Array.isArray(designs) ? designs : [];
    if (!designsArray.length) return [];
    
    switch (filterType) {
      case 'all':
        return designsArray;
      case 'family':
        return (designsArray as any[]).filter((d: any) => d.family && d.familyId);
      case 'category':
        return (designsArray as any[]).filter((d: any) => d.category);
      case 'tags':
        return (designsArray as any[]).filter((d: any) => d.tags && d.tags.length > 0);
      default:
        return designsArray;
    }
  }, [designs, filterType, featuredData, archivedData]);
  
  // ترکیب loading states
  const isLoading = loading || (filterType === 'favorites' && featuredLoading) || (filterType === 'archive' && archivedLoading);

  const handleDesignSelect = (designId: string) => {
    const newSelection = selectedDesigns.includes(designId)
      ? selectedDesigns.filter(id => id !== designId)
      : [...selectedDesigns, designId];
    onDesignSelection(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedDesigns.length === filteredDesigns.length) {
      onDesignSelection([]);
    } else {
      onDesignSelection((filteredDesigns as any[]).map((d: any) => d.id));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'success';
      case 'approved': return 'primary';
      case 'rejected': return 'error';
      case 'archived': return 'default';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'new': return 'جدید';
      case 'approved': return 'تأیید شده';
      case 'rejected': return 'رد شده';
      case 'archived': return 'آرشیو شده';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>در حال بارگذاری طرح‌ها...</Typography>
      </Box>
    );
  }

  if (error || (filterType === 'favorites' && featuredData === undefined && !featuredLoading) || (filterType === 'archive' && archivedData === undefined && !archivedLoading)) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        خطا در بارگذاری طرح‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header with Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          {filterType === 'all' && 'همه طرح‌ها'}
          {filterType === 'family' && 'طرح‌های دارای خانواده'}
          {filterType === 'category' && 'طرح‌های دسته‌بندی شده'}
          {filterType === 'tags' && 'طرح‌های دارای تگ'}
          {filterType === 'favorites' && 'طرح‌های منتخب'}
          {filterType === 'archive' && 'طرح‌های آرشیو شده'}
          ({filteredDesigns.length} مورد)
        </Typography>
        
        <Stack direction="row" spacing={1}>
          {selectedDesigns.length > 0 && (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={onOpenBulkEditModal}
            >
              ویرایش دسته‌ای ({selectedDesigns.length})
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<GroupIcon />}
            onClick={onOpenFamilyModal}
          >
            مدیریت خانواده‌ها
          </Button>
        </Stack>
      </Box>

      {/* Select All */}
      {filteredDesigns.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={handleSelectAll}
          >
            {selectedDesigns.length === filteredDesigns.length ? 'لغو انتخاب همه' : 'انتخاب همه'}
          </Button>
        </Box>
      )}

      {/* Designs Grid */}
      {filteredDesigns.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            هیچ طرحی یافت نشد
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            هیچ طرحی یافت نشد
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredDesigns.map((design) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={design.id}>
              <Card 
                sx={{ 
                  cursor: 'pointer',
                  border: selectedDesigns.includes(design.id) ? '2px solid #2196f3' : '1px solid #e0e0e0',
                  '&:hover': { 
                    boxShadow: 3,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.2s ease-in-out'
                  }
                }}
                onClick={() => handleDesignSelect(design.id)}
              >
                {/* SVG Preview */}
                <Box
                  sx={{
                    height: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%)',
                    backgroundSize: '20px 20px',
                    position: 'relative'
                  }}
                >
                  {/* SVG Content */}
                  <Box
                    sx={{
                      width: '90%',
                      height: '90%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      '& svg': {
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain'
                      }
                    }}
                  >
                    {design.svgContent ? (
                      <img
                        src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(design.svgContent)}`}
                        alt={design.name}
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
                          fontSize: '12px'
                        }}
                      >
                        SVG Preview
                      </Box>
                    )}
                  </Box>

                  {/* Selection Checkbox */}
                  <IconButton
                    sx={{ 
                      position: 'absolute', 
                      top: 8, 
                      left: 8,
                      bgcolor: selectedDesigns.includes(design.id) ? '#2196f3' : 'rgba(255, 255, 255, 0.8)',
                      color: selectedDesigns.includes(design.id) ? 'white' : '#666',
                      '&:hover': { 
                        bgcolor: selectedDesigns.includes(design.id) ? '#1976d2' : 'rgba(255, 255, 255, 0.9)',
                        transform: 'scale(1.1)'
                      },
                      transition: 'all 0.2s ease-in-out'
                    }}
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDesignSelect(design.id);
                    }}
                  >
                    {selectedDesigns.includes(design.id) ? (
                      <CheckCircleIcon />
                    ) : (
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          border: '2px solid currentColor',
                          borderRadius: '50%'
                        }}
                      />
                    )}
                  </IconButton>

                  {/* Status Badge */}
                  <Chip
                    label={getStatusText(design.status)}
                    color={getStatusColor(design.status) as any}
                    size="small"
                    sx={{ position: 'absolute', top: 8, right: 8 }}
                  />

                  {/* Family Status */}
                  {!design.hasFamily && (
                    <Chip
                      label="بدون خانواده"
                      color="default"
                      size="small"
                      sx={{ position: 'absolute', top: 40, right: 8 }}
                    />
                  )}

                  {/* Action Menu */}
                  <IconButton
                    sx={{ 
                      position: 'absolute', 
                      top: 8, 
                      right: 8,
                      bgcolor: 'rgba(255, 255, 255, 0.8)',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' }
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle menu click
                    }}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                <CardContent>
                  {/* Design Info */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                      {design.name}
                    </Typography>
                    <Typography variant="body2" color="primary" fontWeight="bold">
                      {design.code}
                    </Typography>
                  </Box>

                  {/* Type and Status */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                    <Chip 
                      label={design.type} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                    <Chip 
                      label={getStatusText(design.status)} 
                      size="small" 
                      color={getStatusColor(design.status) as any}
                      variant="outlined"
                    />
                    {design.isFavorite && (
                      <Chip 
                        icon={<StarIcon />}
                        label="منتخب" 
                        size="small" 
                        color="warning" 
                        variant="outlined"
                      />
                    )}
                  </Box>

                  {/* Tags */}
                  {design.tags && design.tags.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                      {design.tags.slice(0, 3).map((tag, index) => (
                        <Chip 
                          key={index} 
                          label={tag} 
                          size="small" 
                          variant="outlined"
                          clickable
                          sx={{
                            '&:hover': {
                              bgcolor: 'primary.light',
                              color: 'white'
                            }
                          }}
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

                  {/* Details */}
                  <Box sx={{ 
                    background: 'rgba(0, 0, 0, 0.05)', 
                    borderRadius: 1, 
                    p: 1, 
                    mb: 2 
                  }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">نوع:</Typography>
                      <Typography variant="caption" fontWeight="bold">{design.type}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">اندازه:</Typography>
                      <Typography variant="caption" fontWeight="bold">
                        {design.dimensions.width}×{design.dimensions.height}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">خانواده:</Typography>
                      <Typography 
                        variant="caption" 
                        fontWeight="bold"
                        color={design.hasFamily ? 'success.main' : 'text.secondary'}
                      >
                        {design.family || 'بدون خانواده'}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Upload Date */}
                  <Typography variant="caption" color="text.secondary">
                    {new Date(design.uploadedAt).toLocaleDateString('fa-IR')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};