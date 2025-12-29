import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { setsApi } from '../../../services/api/sets';

export const useSets = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['sets'],
    queryFn: async () => {
      return await setsApi.getAll();
    },
  });
  
  const rawSets = data?.results || [];
  
  // Transform SetDesign to include display properties
  const sets = rawSets.map((set: any) => ({
    ...set,
    name: set.user_template_detail?.customer_name || set.user_template?.user?.username || `ست‌بندی ${set.id}`,
    category: set.user_template_detail?.customer_name || 'بدون دسته',
    description: set.notes || '',
    fields: set.user_template?.measurements ? Object.keys(set.user_template.measurements) : [],
    isActive: set.status !== 'done' && set.status !== 'cancelled',
    createdAt: set.created_at,
  }));
  
  const uniqueCategories = new Set(sets.map((s: any) => s.category).filter(Boolean)).size;
  const recentSets = sets.filter((s: any) => {
    const createdDate = new Date(s.created_at);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return createdDate >= weekAgo;
  }).length;
  
  return {
    sets,
    presets: [],
    loading: isLoading,
    error,
    setsStats: {
      total: data?.count || sets.length,
      active: sets.filter((s: any) => s.status !== 'done').length,
      uniqueCategories,
      totalFields: sets.reduce((sum: number, s: any) => sum + (s.fields?.length || 0), 0),
      recentSets,
    },
    recentSets: sets.slice(0, 5),
    setsByCategory: {},
    topCategories: [],
  };
};

export const useSet = (id: string) => {
  return useQuery({
    queryKey: ['sets', id],
    queryFn: async () => {
      return await setsApi.getById(id);
    },
    enabled: !!id,
  });
};

export const useCreateSet = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: setsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sets'] });
    },
  });
};

export const useUpdateSet = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => setsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sets'] });
    },
  });
};

export const useDeleteSet = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: setsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sets'] });
    },
  });
};

export const useDuplicateSet = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      // Implement duplicate logic if available
      const setData = await setsApi.getById(id);
      const { id: _, ...newData } = setData;
      return await setsApi.create(newData as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sets'] });
    },
  });
};

export const useSetPresets = () => {
  return useQuery({
    queryKey: ['sets', 'presets'],
    queryFn: async () => {
      // Return empty array if getPresets doesn't exist
      return { results: [], count: 0 };
    },
  });
};
