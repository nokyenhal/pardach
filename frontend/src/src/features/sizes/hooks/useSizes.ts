import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sizesApi } from '../../../services/api/sizes';

export const useSizes = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['sizes'],
    queryFn: async () => {
      return await sizesApi.getAll();
    },
  });
  
  const sizes = data?.results || [];
  const uniqueCategories = new Set(sizes.map((s: any) => s.category || 'بدون دسته').filter(Boolean)).size;
  const recentSizes = sizes.filter((s: any) => {
    const createdDate = new Date(s.created_at || s.createdAt || 0);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return createdDate >= weekAgo;
  }).length;
  
  return {
    sizes,
    presets: [],
    loading: isLoading,
    error,
    sizesStats: {
      total: data?.count || sizes.length,
      active: sizes.filter((s: any) => s.isActive !== false).length,
      uniqueCategories,
      activeSizes: sizes.filter((s: any) => s.isActive !== false).length,
      recentSizes,
    },
    recentSizes: sizes.slice(0, 5),
    sizesByCategory: {},
    topCategories: [],
  };
};

export const useSize = (id: string) => {
  return useQuery({
    queryKey: ['sizes', id],
    queryFn: async () => {
      return await sizesApi.getById(id);
    },
    enabled: !!id,
  });
};

export const useCreateSize = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: sizesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
    },
  });
};

export const useUpdateSize = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => sizesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
    },
  });
};

export const useDeleteSize = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: sizesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
    },
  });
};

export const useSizesByCategory = (category: string) => {
  return useQuery({
    queryKey: ['sizes', 'category', category],
    queryFn: async () => {
      return await sizesApi.getByCategory(category);
    },
    enabled: !!category,
  });
};
