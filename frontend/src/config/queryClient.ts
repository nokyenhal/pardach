import { QueryClient, DefaultOptions } from '@tanstack/react-query';
import { cacheUtils } from '../utils/cache';

// Default query options
const queryConfig: DefaultOptions = {
  queries: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 4xx errors
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  },
  mutations: {
    retry: false,
  },
};

// Create query client
export const queryClient = new QueryClient({
  defaultOptions: queryConfig,
});

// Query key factories
export const queryKeys = {
  // Orders
  orders: {
    all: ['orders'] as const,
    lists: () => [...queryKeys.orders.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.orders.lists(), filters] as const,
    details: () => [...queryKeys.orders.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.orders.details(), id] as const,
  },
  
  // Reports
  reports: {
    all: ['reports'] as const,
    lists: () => [...queryKeys.reports.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.reports.lists(), filters] as const,
    details: () => [...queryKeys.reports.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.reports.details(), id] as const,
    stats: () => [...queryKeys.reports.all, 'stats'] as const,
  },
  
  // Auth
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
    roles: () => [...queryKeys.auth.all, 'roles'] as const,
    businesses: () => [...queryKeys.auth.all, 'businesses'] as const,
  },
  
  // Designs
  designs: {
    all: ['designs'] as const,
    lists: () => [...queryKeys.designs.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.designs.lists(), filters] as const,
    details: () => [...queryKeys.designs.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.designs.details(), id] as const,
  },
  
  // Templates
  templates: {
    all: ['templates'] as const,
    lists: () => [...queryKeys.templates.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.templates.lists(), filters] as const,
    details: () => [...queryKeys.templates.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.templates.details(), id] as const,
  },
};

// Cache invalidation helpers
export const invalidateQueries = {
  orders: () => queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
  reports: () => queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  auth: () => queryClient.invalidateQueries({ queryKey: queryKeys.auth.all }),
  designs: () => queryClient.invalidateQueries({ queryKey: queryKeys.designs.all }),
  templates: () => queryClient.invalidateQueries({ queryKey: queryKeys.templates.all }),
};

// Prefetch helpers
export const prefetchQueries = {
  orders: (filters: Record<string, any>) => {
    const key = queryKeys.orders.list(filters);
    const cacheKey = cacheUtils.generateKey('orders', filters);
    
    return queryClient.prefetchQuery({
      queryKey: key,
      queryFn: async () => {
        return cacheUtils.cacheApiResponse(cacheKey, async () => {
          // This would be replaced with actual API call
          return [];
        });
      },
    });
  },
  
  reports: (filters: Record<string, any>) => {
    const key = queryKeys.reports.list(filters);
    const cacheKey = cacheUtils.generateKey('reports', filters);
    
    return queryClient.prefetchQuery({
      queryKey: key,
      queryFn: async () => {
        return cacheUtils.cacheApiResponse(cacheKey, async () => {
          // This would be replaced with actual API call
          return [];
        });
      },
    });
  },
};

export default queryClient;
