import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useCustomers } from '../hooks/useCustomers';
import { CustomerForm } from '../components/CustomerForm';

interface Customer {
  id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
  city?: string;
  postal_code?: string;
  total_orders?: number;
  total_spent?: number;
  last_order_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  avatar?: string;
}

// Mock data removed - using real API data

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'success';
    case 'inactive':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'active':
      return 'فعال';
    case 'inactive':
      return 'غیرفعال';
    default:
      return status;
  }
};

const CustomersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  
  // Use real API data
  const { 
    customers, 
    isLoading, 
    error, 
    addCustomerMutation, 
    updateCustomerMutation, 
    deleteCustomerMutation 
  } = useCustomers();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, customerId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedCustomer(customerId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCustomer(null);
  };

  const handleViewCustomer = () => {
    if (selectedCustomer) {
      console.log('View customer:', selectedCustomer);
    }
    handleMenuClose();
  };

  const handleEditCustomer = () => {
    if (selectedCustomer) {
      const customersArray = Array.isArray(customers) ? customers : [];
      const customer = customersArray.find(c => c.id === selectedCustomer);
      if (customer) {
        setEditingCustomer(customer);
        setOpenDialog(true);
      }
    }
    handleMenuClose();
  };

  const handleDeleteCustomer = () => {
    if (selectedCustomer) {
      deleteCustomerMutation.mutate(selectedCustomer);
    }
    handleMenuClose();
  };

  const handleAddCustomer = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingCustomer(null);
  };

  // Ensure customers is an array
  const customersArray = Array.isArray(customers) ? customers : [];

  // Transform API data to match UI expectations
  const transformedCustomers = customersArray.map(customer => ({
    id: customer.id,
    firstName: (customer as any).first_name || (customer as any).username?.split(' ')[0] || customer.name?.split(' ')[0] || '',
    lastName: (customer as any).last_name || (customer as any).username?.split(' ').slice(1).join(' ') || customer.name?.split(' ').slice(1).join(' ') || '',
    email: customer.email || '',
    phone: customer.phone || '',
    address: customer.address || '',
    company: customer.company || '',
    totalOrders: (customer as any).total_orders || 0,
    totalSpent: (customer as any).total_spent || 0,
    lastOrderDate: (customer as any).last_order_date || customer.updatedAt || '',
    status: (customer as any).is_active !== undefined ? ((customer as any).is_active ? 'active' : 'inactive') : (customer.isActive ? 'active' : 'inactive'),
  }));

  const filteredCustomers = transformedCustomers.filter(customer =>
    customer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    (customer.company && customer.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            مشتریان
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddCustomer}
          >
            مشتری جدید
          </Button>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="جستجو در مشتریان..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant={viewMode === 'table' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('table')}
            >
              جدول
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('grid')}
            >
              کارت
            </Button>
          </Box>
        </Paper>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            خطا در بارگذاری مشتریان: {error instanceof Error ? error.message : 'خطای ناشناخته'}
          </Alert>
        ) : viewMode === 'table' ? (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>نام</TableCell>
                  <TableCell>ایمیل</TableCell>
                  <TableCell>تلفن</TableCell>
                  <TableCell>شرکت</TableCell>
                  <TableCell>تعداد سفارشات</TableCell>
                  <TableCell>مجموع خرید</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(Array.isArray(customers) ? customers : []).map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {((customer as any).first_name || customer.name?.split(' ')[0] || (customer as any).username || '?')[0]}
                          {((customer as any).last_name || customer.name?.split(' ')[1] || '')[0]}
                        </Avatar>
                        {(customer as any).first_name && (customer as any).last_name
                          ? `${(customer as any).first_name} ${(customer as any).last_name}`
                          : customer.name || (customer as any).username || 'نامشخص'}
                      </Box>
                    </TableCell>
                    <TableCell>{customer.email || '-'}</TableCell>
                    <TableCell>{customer.phone || '-'}</TableCell>
                    <TableCell>{customer.company || '-'}</TableCell>
                    <TableCell>{(customer as any).total_orders || 0}</TableCell>
                    <TableCell>{((customer as any).total_spent || 0).toLocaleString()} تومان</TableCell>
                    <TableCell>
                      <Chip
                        label={((customer as any).is_active !== undefined ? (customer as any).is_active : customer.isActive) ? 'فعال' : 'غیرفعال'}
                        color={((customer as any).is_active !== undefined ? (customer as any).is_active : customer.isActive) ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, customer.id)}
                      >
                        <MoreIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Grid container spacing={3}>
            {(Array.isArray(customers) ? customers : []).map((customer) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={customer.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 48, height: 48 }}>
                          {((customer as any).first_name || customer.name?.split(' ')[0] || (customer as any).username || '?')[0]}
                          {((customer as any).last_name || customer.name?.split(' ')[1] || '')[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" component="h2">
                            {(customer as any).first_name && (customer as any).last_name
                              ? `${(customer as any).first_name} ${(customer as any).last_name}`
                              : customer.name || (customer as any).username || 'نامشخص'}
                          </Typography>
                          {customer.company && (
                            <Typography variant="body2" color="text.secondary">
                              {customer.company}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, customer.id)}
                      >
                        <MoreIcon />
                      </IconButton>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      {customer.email && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <EmailIcon fontSize="small" color="action" />
                          <Typography variant="body2">{customer.email}</Typography>
                        </Box>
                      )}
                      {customer.phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <PhoneIcon fontSize="small" color="action" />
                          <Typography variant="body2">{customer.phone}</Typography>
                        </Box>
                      )}
                      {customer.address && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <LocationIcon fontSize="small" color="action" />
                          <Typography variant="body2">{customer.address}</Typography>
                        </Box>
                      )}
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          سفارشات
                        </Typography>
                        <Typography variant="h6">
                          {(customer as any).total_orders || 0}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          مجموع خرید
                        </Typography>
                        <Typography variant="h6" color="primary">
                          {((customer as any).total_spent || 0).toLocaleString()}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Chip
                        label={((customer as any).is_active !== undefined ? (customer as any).is_active : customer.isActive) ? 'فعال' : 'غیرفعال'}
                        color={((customer as any).is_active !== undefined ? (customer as any).is_active : customer.isActive) ? 'success' : 'error'}
                        size="small"
                      />
                      <Typography variant="body2" color="text.secondary">
                        {(customer as any).last_order_date ? `آخرین سفارش: ${new Date((customer as any).last_order_date).toLocaleDateString('fa-IR')}` : 'بدون سفارش'}
                      </Typography>
                    </Box>
                  </CardContent>
                  
                  <CardActions>
                    <Button size="small" startIcon={<ViewIcon />}>
                      مشاهده
                    </Button>
                    <Button size="small" startIcon={<EditIcon />}>
                      ویرایش
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewCustomer}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          <MenuItem onClick={handleEditCustomer}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
          <MenuItem 
            onClick={handleDeleteCustomer}
            disabled={deleteCustomerMutation.isPending}
          >
            <DeleteIcon sx={{ mr: 1 }} />
            {deleteCustomerMutation.isPending ? 'در حال حذف...' : 'حذف'}
          </MenuItem>
        </Menu>

        <CustomerForm
          open={openDialog}
          onClose={handleCloseDialog}
          customer={editingCustomer}
        />
      </Box>
    </MainLayout>
  );
};

export default CustomersPage;