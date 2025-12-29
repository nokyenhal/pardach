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
import { useCustomers } from '../hooks/useCustomers';
import { CustomersTable } from './CustomersTable';
import { CustomersGrid } from './CustomersGrid';
import { CustomersList } from './CustomersList';
import { CustomersFilters } from './CustomersFilters';
import { TableSkeleton, EmptyState } from '../../../shared/components/common';

export const CustomersPage: React.FC = () => {
  const {
    customers,
    loading,
    error,
    customersStats,
    recentCustomers,
    customersByCity,
    topCities,
  } = useCustomers();

  // Local state
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'list'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    // This would trigger a refetch in the hook
    window.location.reload();
  }, []);

  // Handle add customer
  const handleAddCustomer = useCallback(() => {
    // This would open a modal or navigate to add customer page
    console.log('Add customer');
  }, []);

  // Get filtered and sorted customers
  const filteredCustomers = useMemo(() => {
    let filtered = customers;

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(customer => 
        customer.name?.toLowerCase().includes(term) ||
        customer.phone?.includes(term) ||
        customer.email?.toLowerCase().includes(term) ||
        customer.city?.toLowerCase().includes(term) ||
        customer.address?.toLowerCase().includes(term)
      );
    }

    // Apply city filter
    if (filterCity) {
      filtered = filtered.filter(customer => customer.city === filterCity);
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(customer => (customer as any).type === filterType);
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(customer => {
        const status = (customer as any).status || (customer.isActive ? 'active' : 'inactive');
        return status === filterStatus;
      });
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
      case 'phone':
        filtered.sort((a, b) => a.phone.localeCompare(b.phone));
        break;
      case 'city':
        filtered.sort((a, b) => (a.city || '').localeCompare(b.city || ''));
        break;
      default:
        break;
    }

    return filtered;
  }, [customers, searchTerm, filterCity, filterType, filterStatus, sortBy]);

  // Get paginated customers
  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredCustomers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCustomers, currentPage, itemsPerPage]);

  // Get unique cities for filter
  const availableCities = useMemo(() => {
    const cities = [...new Set(customers.map(c => c.city).filter(Boolean))];
    return cities.sort();
  }, [customers]);

  // Handle customer selection for bulk actions
  const handleCustomerSelection = useCallback((customerId: string) => {
    setSelectedCustomers(prev => 
      prev.includes(customerId) 
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    );
  }, []);

  // Handle select all customers
  const handleSelectAll = useCallback(() => {
    if (selectedCustomers.length === paginatedCustomers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(paginatedCustomers.map(c => c.id));
    }
  }, [selectedCustomers.length, paginatedCustomers]);

  // Loading state
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <TableSkeleton rows={8} columns={6} />
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <EmptyState
          type="error"
          title="خطا در بارگذاری مشتریان"
          message={error instanceof Error ? error.message : 'خطای ناشناخته'}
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
                مدیریت مشتریان
              </Typography>
              <Chip 
                label={`${customersStats.total} مشتری`} 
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
                onClick={handleAddCustomer}
                sx={{ borderRadius: 2 }}
              >
                مشتری جدید
              </Button>
            </Stack>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main" fontWeight="bold">
                  {customersStats.total}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  کل مشتریان
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  {customersStats.withOrders}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  مشتریان با سفارش
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main" fontWeight="bold">
                  {customersStats.newThisMonth}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  مشتریان جدید این ماه
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  {availableCities.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  شهرهای مختلف
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Filters */}
      <CustomersFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterCity={filterCity}
        onCityChange={setFilterCity}
        filterType={filterType}
        onTypeChange={setFilterType}
        filterStatus={filterStatus}
        onStatusChange={setFilterStatus}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
        availableCities={availableCities as string[]}
        onClearFilters={() => {
          setSearchTerm('');
          setFilterCity('');
          setFilterType('all');
          setFilterStatus('all');
          setSortBy('newest');
        }}
      />

      {/* View Mode Toggle and Stats */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {filteredCustomers.length} مشتری از {customersStats.total} مشتری
          </Typography>
          {selectedCustomers.length > 0 && (
            <Chip 
              label={`${selectedCustomers.length} انتخاب شده`} 
              color="primary" 
              onDelete={() => setSelectedCustomers([])}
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
          <Button
            variant={viewMode === 'list' ? 'contained' : 'outlined'}
            onClick={() => setViewMode('list')}
            size="small"
          >
            لیست
          </Button>
        </Stack>
      </Box>

      {/* Customers Display */}
      <Card>
        <CardContent>
          {filteredCustomers.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                هیچ مشتری یافت نشد
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {searchTerm || filterCity || filterType !== 'all' || filterStatus !== 'all' 
                  ? 'لطفاً فیلترهای جستجو را تغییر دهید'
                  : 'برای شروع، مشتری جدید اضافه کنید'
                }
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddCustomer}
              >
                اضافه کردن مشتری جدید
              </Button>
            </Box>
          ) : (
            <>
              {/* Table View */}
              {viewMode === 'table' && (
                <CustomersTable
                  customers={paginatedCustomers as any}
                  selectedCustomers={selectedCustomers}
                  onCustomerSelection={handleCustomerSelection}
                  onSelectAll={handleSelectAll}
                />
              )}

              {/* Grid View */}
              {viewMode === 'grid' && (
                <CustomersGrid
                  customers={paginatedCustomers as any}
                  selectedCustomers={selectedCustomers}
                  onCustomerSelection={handleCustomerSelection}
                />
              )}

              {/* List View */}
              {viewMode === 'list' && (
                <CustomersList
                  customers={paginatedCustomers as any}
                  selectedCustomers={selectedCustomers}
                  onCustomerSelection={handleCustomerSelection}
                />
              )}

              {/* Pagination */}
              {filteredCustomers.length > itemsPerPage && (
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
