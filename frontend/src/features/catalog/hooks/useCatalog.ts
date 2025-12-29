import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { designsApi, catalogMetaApi } from '../../../services/api';
import { useNotifications } from '../../../shared/hooks/useNotifications';

export interface Design {
  id: string;
  code: string;
  type: string;
  status: string;
  familyId?: string;
  familyName?: string;
  tags: string[];
  notes?: string;
  fileId?: string;
  file?: any;
  fileWidth?: number;
  fileHeight?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Family {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  designCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogFilters {
  type: string;
  status: string;
  family: string;
  search: string;
}

export const useCatalog = () => {
  const { showSuccess, showError } = useNotifications();
  const queryClient = useQueryClient();

  // Queries
  const { data: designsResponse, isLoading: designsLoading, error: designsError } = useQuery({
    queryKey: ['designs'],
    queryFn: async () => {
      const response = await designsApi.getDesigns();
      return (response as any)?.data?.results || (response as any)?.data || [];
    },
  });

  const designs: Design[] = Array.isArray(designsResponse) ? designsResponse : [];

  const { data: families = [], isLoading: familiesLoading } = useQuery({
    queryKey: ['families'],
    queryFn: catalogMetaApi.getFamilies,
  });

  const { data: tags = [], isLoading: tagsLoading } = useQuery({
    queryKey: ['tags'],
    queryFn: catalogMetaApi.getTags,
  });

  // Mutations
  const addDesignMutation = useMutation({
    mutationFn: (formData: FormData) => designsApi.createDesign(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      showSuccess('طراحی با موفقیت اضافه شد');
    },
    onError: (error: any) => {
      showError(`خطا در اضافه کردن طراحی: ${error.message}`);
    },
  });

  const updateDesignMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v: any) => formData.append(key, v.toString()));
          } else {
            formData.append(key, value.toString());
          }
        }
      });
      return designsApi.updateDesign(id, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      showSuccess('طراحی با موفقیت به‌روزرسانی شد');
    },
    onError: (error: any) => {
      showError(`خطا در به‌روزرسانی طراحی: ${error.message}`);
    },
  });

  const deleteDesignMutation = useMutation({
    mutationFn: (id: string) => designsApi.deleteDesign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
      showSuccess('طراحی با موفقیت حذف شد');
    },
    onError: (error: any) => {
      showError(`خطا در حذف طراحی: ${error.message}`);
    },
  });

  const addFamilyMutation = useMutation({
    mutationFn: catalogMetaApi.createFamily,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      showSuccess('خانواده با موفقیت اضافه شد');
    },
    onError: (error: any) => {
      showError(`خطا در اضافه کردن خانواده: ${error.message}`);
    },
  });

  const updateFamilyMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => catalogMetaApi.updateFamily(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      showSuccess('خانواده با موفقیت به‌روزرسانی شد');
    },
    onError: (error: any) => {
      showError(`خطا در به‌روزرسانی خانواده: ${error.message}`);
    },
  });

  const deleteFamilyMutation = useMutation({
    mutationFn: catalogMetaApi.deleteFamily,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      showSuccess('خانواده با موفقیت حذف شد');
    },
    onError: (error: any) => {
      showError(`خطا در حذف خانواده: ${error.message}`);
    },
  });

  // Local state
  const [selectedDesigns, setSelectedDesigns] = useState<string[]>([]);
  const [filters, setFilters] = useState<CatalogFilters>({
    type: '',
    status: '',
    family: '',
    search: ''
  });
  const [sortBy, setSortBy] = useState('newest');
  const [gridDensity, setGridDensity] = useState(4);

  // Computed values
  const filteredDesigns = useMemo(() => {
    let filtered = designs;

    if (filters.type) {
      filtered = filtered.filter(design => design.type === filters.type);
    }

    if (filters.status) {
      filtered = filtered.filter(design => design.status === filters.status);
    }

    if (filters.family) {
      if (filters.family === 'no-family') {
        filtered = filtered.filter(design => !design.familyId);
      } else {
        filtered = filtered.filter(design => design.familyId === filters.family);
      }
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(design => 
        design.code.toLowerCase().includes(searchTerm) ||
        (design.tags && design.tags.some(tag => tag.toLowerCase().includes(searchTerm))) ||
        (design.notes && design.notes.toLowerCase().includes(searchTerm))
      );
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'code':
        filtered.sort((a, b) => a.code.localeCompare(b.code));
        break;
      case 'name':
        filtered.sort((a, b) => {
          const aFile = designs.find(d => d.id === a.id)?.file;
          const bFile = designs.find(d => d.id === b.id)?.file;
          return (aFile?.originalName || '').localeCompare(bFile?.originalName || '');
        });
        break;
      case 'size_desc': {
        const getArea = (d: Design) => (d.fileWidth || 0) * (d.fileHeight || 0);
        filtered.sort((a, b) => getArea(b) - getArea(a));
        break;
      }
      case 'size_asc': {
        const getArea = (d: Design) => (d.fileWidth || 0) * (d.fileHeight || 0);
        filtered.sort((a, b) => getArea(a) - getArea(b));
        break;
      }
      default:
        break;
    }

    return filtered;
  }, [designs, filters, sortBy]);

  const catalogStats = useMemo(() => {
    const total = designs.length;
    const visible = filteredDesigns.length;
    const selected = selectedDesigns.length;
    
    const byType: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    const byFamily: Record<string, number> = {};
    
    designs.forEach(design => {
      byType[design.type] = (byType[design.type] || 0) + 1;
      byStatus[design.status] = (byStatus[design.status] || 0) + 1;
      const familyName = design.familyName || 'بدون خانواده';
      byFamily[familyName] = (byFamily[familyName] || 0) + 1;
    });

    return {
      total,
      visible,
      selected,
      byType,
      byStatus,
      byFamily
    };
  }, [designs, filteredDesigns, selectedDesigns]);

  const uniqueTypes = useMemo(() => {
    return [...new Set(designs.map(d => d.type).filter(Boolean))].sort();
  }, [designs]);

  const uniqueStatuses = useMemo(() => {
    return [...new Set(designs.map(d => d.status).filter(Boolean))].sort();
  }, [designs]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    designs.forEach(design => {
      if (design.tags) {
        design.tags.forEach(tag => tagSet.add(tag));
      }
    });
    return [...tagSet].sort();
  }, [designs]);

  // Actions
  const selectDesign = useCallback((designId: string) => {
    setSelectedDesigns(prev => 
      prev.includes(designId) 
        ? prev.filter(id => id !== designId)
        : [...prev, designId]
    );
  }, []);

  const selectAllDesigns = useCallback(() => {
    setSelectedDesigns(filteredDesigns.map(design => design.id));
  }, [filteredDesigns]);

  const deselectAllDesigns = useCallback(() => {
    setSelectedDesigns([]);
  }, []);

  const updateFilters = useCallback((newFilters: Partial<CatalogFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      type: '',
      status: '',
      family: '',
      search: ''
    });
  }, []);

  const getDesignsByFamily = useCallback((familyId: string) => {
    return designs.filter(design => design.familyId === familyId);
  }, [designs]);

  const getDesignsByType = useCallback((type: string) => {
    return designs.filter(design => design.type === type);
  }, [designs]);

  const getDesignsByStatus = useCallback((status: string) => {
    return designs.filter(design => design.status === status);
  }, [designs]);

  return {
    // State
    designs,
    families,
    tags,
    categories: [] as any[],
    loading: designsLoading || familiesLoading || tagsLoading,
    error: designsError,
    selectedDesigns,
    setSelectedDesigns,
    filters,
    sortBy,
    gridDensity,
    
    // Actions
    addDesign: addDesignMutation.mutate,
    updateDesign: updateDesignMutation.mutate,
    deleteDesign: deleteDesignMutation.mutate,
    addFamily: addFamilyMutation.mutate,
    updateFamily: updateFamilyMutation.mutate,
    deleteFamily: deleteFamilyMutation.mutate,
    selectDesign,
    selectAllDesigns,
    deselectAllDesigns,
    updateFilters,
    clearFilters,
    setSortBy,
    setGridDensity,
    
    // Computed values
    filteredDesigns,
    catalogStats,
    uniqueTypes,
    uniqueStatuses,
    allTags,
    
    // Utility functions
    getDesignsByFamily,
    getDesignsByType,
    getDesignsByStatus
  };
};
