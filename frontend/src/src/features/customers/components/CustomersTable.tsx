import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  IconButton,
  Avatar,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
} from '@mui/icons-material';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  type?: string;
  status?: string;
  orderCount?: number;
  totalAmount?: number;
  createdAt: string;
}

interface CustomersTableProps {
  customers: Customer[];
  selectedCustomers: string[];
  onCustomerSelection: (customerId: string) => void;
  onSelectAll: () => void;
}

export const CustomersTable: React.FC<CustomersTableProps> = ({
  customers,
  selectedCustomers,
  onCustomerSelection,
  onSelectAll,
}) => {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox">
              <Checkbox
                indeterminate={selectedCustomers.length > 0 && selectedCustomers.length < customers.length}
                checked={selectedCustomers.length === customers.length && customers.length > 0}
                onChange={onSelectAll}
              />
            </TableCell>
            <TableCell>نام</TableCell>
            <TableCell>اطلاعات تماس</TableCell>
            <TableCell>آدرس</TableCell>
            <TableCell>نوع</TableCell>
            <TableCell>وضعیت</TableCell>
            <TableCell>آمار</TableCell>
            <TableCell align="center">عملیات</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id} hover>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={selectedCustomers.includes(customer.id)}
                  onChange={() => onCustomerSelection(customer.id)}
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {customer.name?.charAt(0) || '?'}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      {customer.name || 'نامشخص'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {customer.id}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography variant="body2">
                      {customer.phone || 'ثبت نشده'}
                    </Typography>
                  </Box>
                  {customer.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <EmailIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {customer.email}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocationIcon fontSize="small" color="action" />
                    <Typography variant="body2">
                      {customer.city || 'نامشخص'}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {customer.address || 'آدرس ثبت نشده'}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  icon={customer.type === 'corporate' ? <BusinessIcon /> : <PersonIcon />}
                  label={customer.type === 'corporate' ? 'شرکتی' : 'فردی'}
                  color={customer.type === 'corporate' ? 'primary' : 'default'}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={customer.status || 'فعال'}
                  color={customer.status === 'vip' ? 'warning' : customer.status === 'inactive' ? 'error' : 'success'}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Typography variant="body2">
                    {customer.orderCount || 0} سفارش
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {customer.totalAmount ? `${new Intl.NumberFormat('fa-IR').format(customer.totalAmount)} تومان` : 'بدون سفارش'}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell align="center">
                <IconButton size="small">
                  <MoreVertIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
