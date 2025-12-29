import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '../../../services/api';
import { useNotifications } from '../../../shared/hooks/useNotifications';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerCreateData {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  notes?: string;
}

export interface CustomerUpdateData extends Partial<CustomerCreateData> {
  id: string;
}

export const useCustomers = () => {
  const { showSuccess, showError } = useNotifications();
  const queryClient = useQueryClient();

  // Queries
  const { data: customersResponse, isLoading, error } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const response = await customersApi.getAll();
      return Array.isArray(response?.data?.results) ? response.data.results : (response?.data || []);
    },
  });

  const customers = Array.isArray(customersResponse) ? customersResponse : [];

  // Mutations
  const addCustomerMutation = useMutation({
    mutationFn: customersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      showSuccess('مشتری با موفقیت اضافه شد');
    },
    onError: (error: any) => {
      showError(`خطا در اضافه کردن مشتری: ${error.message}`);
    },
  });

  const updateCustomerMutation = useMutation({
    mutationFn: ({ id, ...data }: CustomerUpdateData) => customersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      showSuccess('مشتری با موفقیت به‌روزرسانی شد');
    },
    onError: (error: any) => {
      showError(`خطا در به‌روزرسانی مشتری: ${error.message}`);
    },
  });

  const deleteCustomerMutation = useMutation({
    mutationFn: customersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      showSuccess('مشتری با موفقیت حذف شد');
    },
    onError: (error: any) => {
      showError(`خطا در حذف مشتری: ${error.message}`);
    },
  });

  const searchCustomersMutation = useMutation({
    mutationFn: customersApi.search,
    onError: (error: any) => {
      showError(`خطا در جستجوی مشتری: ${error.message}`);
    },
  });

  // Computed values
  const customersStats = useMemo(() => {
    const total = customers.length;
    const cities = [...new Set(customers.map(c => c.city).filter(Boolean))] as string[];
    const uniqueCities = cities.length;
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth = customers.filter(c => new Date(c.createdAt) >= startOfMonth).length;
    const withOrders = customers.filter(c => (c as any).orderCount > 0).length;
    
    const customersWithOrderCount = customers.map(customer => ({
      ...customer,
      orderCount: 0 // This would be calculated from orders
    }));

    return {
      total,
      uniqueCities,
      cities,
      customersWithOrderCount,
      withOrders,
      newThisMonth
    };
  }, [customers]);

  const recentCustomers = useMemo(() => {
    return customers
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);
  }, [customers]);

  const customersByCity = useMemo(() => {
    const cityGroups: Record<string, any[]> = {};
    customers.forEach(customer => {
      const city = customer.city || 'نامشخص';
      if (!cityGroups[city]) {
        cityGroups[city] = [];
      }
      cityGroups[city].push(customer as any);
    });
    return cityGroups;
  }, [customers]);

  const topCities = useMemo(() => {
    const cityCounts: Record<string, number> = {};
    customers.forEach(customer => {
      const city = customer.city || 'نامشخص';
      cityCounts[city] = (cityCounts[city] || 0) + 1;
    });
    
    return Object.entries(cityCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([city, count]) => ({ city, count }));
  }, [customers]);

  // Actions
  const getCustomersByCity = useCallback((city: string) => {
    return customers.filter(customer => customer.city === city);
  }, [customers]);

  const getCustomersByPhone = useCallback((phone: string) => {
    return customers.filter(customer => customer.phone.includes(phone));
  }, [customers]);

  const getCustomerByPhone = useCallback((phone: string) => {
    return customers.find(customer => customer.phone === phone) || null;
  }, [customers]);

  const validateCustomer = useCallback((customerData: CustomerCreateData) => {
    const errors: Record<string, string> = {};
    
    if (!customerData.name || customerData.name.trim().length < 2) {
      errors.name = 'نام مشتری باید حداقل ۲ کاراکتر باشد';
    }
    
    if (!customerData.phone || !/^09\d{9}$/.test(customerData.phone)) {
      errors.phone = 'شماره تماس باید با ۰۹ شروع شده و ۱۱ رقم باشد';
    }
    
    if (customerData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerData.email)) {
      errors.email = 'ایمیل وارد شده معتبر نیست';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }, []);

  const checkDuplicatePhone = useCallback((phone: string, excludeId?: string) => {
    return customers.some(customer => 
      customer.phone === phone && customer.id !== excludeId
    );
  }, [customers]);

  return {
    // State
    customers,
    loading: isLoading,
    isLoading,
    error,
    
    // Mutations
    addCustomerMutation,
    updateCustomerMutation,
    deleteCustomerMutation,
    
    // Actions
    addCustomer: addCustomerMutation.mutate,
    updateCustomer: updateCustomerMutation.mutate,
    deleteCustomer: deleteCustomerMutation.mutate,
    searchCustomers: searchCustomersMutation.mutate,
    getCustomersByCity,
    getCustomersByPhone,
    getCustomerByPhone,
    validateCustomer,
    checkDuplicatePhone,
    
    // Computed values
    customersStats,
    recentCustomers,
    customersByCity,
    topCities
  };
};
