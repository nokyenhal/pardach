import React from 'react';
import {
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Checkbox,
  Avatar,
  Typography,
  Box,
  Chip,
  IconButton,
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

interface CustomersListProps {
  customers: Customer[];
  selectedCustomers: string[];
  onCustomerSelection: (customerId: string) => void;
}

export const CustomersList: React.FC<CustomersListProps> = ({
  customers,
  selectedCustomers,
  onCustomerSelection,
}) => {
  return (
    <List>
      {customers.map((customer) => (
        <ListItem key={customer.id} divider>
          <ListItemIcon>
            <Checkbox
              checked={selectedCustomers.includes(customer.id)}
              onChange={() => onCustomerSelection(customer.id)}
            />
          </ListItemIcon>
          <ListItemIcon>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              {customer.name?.charAt(0) || '?'}
            </Avatar>
          </ListItemIcon>
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6">
                  {customer.name || 'نامشخص'}
                </Typography>
                <Chip
                  label={customer.type === 'corporate' ? 'شرکتی' : 'فردی'}
                  size="small"
                  color={customer.type === 'corporate' ? 'primary' : 'default'}
                  variant="outlined"
                />
                <Chip
                  label={customer.status || 'فعال'}
                  size="small"
                  color={customer.status === 'vip' ? 'warning' : customer.status === 'inactive' ? 'error' : 'success'}
                  variant="outlined"
                />
              </Box>
            }
            secondary={
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {customer.phone || 'ثبت نشده'}
                  </Typography>
                  {customer.email && (
                    <>
                      <EmailIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {customer.email}
                      </Typography>
                    </>
                  )}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {customer.city || 'نامشخص'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {customer.address || 'آدرس ثبت نشده'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ShoppingCartIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {customer.orderCount || 0} سفارش
                  </Typography>
                  {customer.totalAmount && (
                    <>
                      <AttachMoneyIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {new Intl.NumberFormat('fa-IR').format(customer.totalAmount)} تومان
                      </Typography>
                    </>
                  )}
                </Box>
              </Box>
            }
          />
          <ListItemSecondaryAction>
            <IconButton size="small">
              <MoreVertIcon />
            </IconButton>
          </ListItemSecondaryAction>
        </ListItem>
      ))}
    </List>
  );
};
