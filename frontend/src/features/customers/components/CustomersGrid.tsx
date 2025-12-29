import React from 'react';
import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Avatar,
  Typography,
  Checkbox,
  IconButton,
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

interface CustomersGridProps {
  customers: Customer[];
  selectedCustomers: string[];
  onCustomerSelection: (customerId: string) => void;
}

export const CustomersGrid: React.FC<CustomersGridProps> = ({
  customers,
  selectedCustomers,
  onCustomerSelection,
}) => {
  return (
    <Grid container spacing={2}>
      {customers.map((customer) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={customer.id}>
          <Card 
            sx={{ 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              border: selectedCustomers.includes(customer.id) ? 2 : 1,
              borderColor: selectedCustomers.includes(customer.id) ? 'primary.main' : 'divider'
            }}
          >
            <CardHeader
              avatar={
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {customer.name?.charAt(0) || '?'}
                </Avatar>
              }
              action={
                <Box>
                  <Checkbox
                    checked={selectedCustomers.includes(customer.id)}
                    onChange={() => onCustomerSelection(customer.id)}
                    size="small"
                  />
                  <IconButton size="small">
                    <MoreVertIcon />
                  </IconButton>
                </Box>
              }
              title={
                <Typography variant="h6" noWrap>
                  {customer.name || 'نامشخص'}
                </Typography>
              }
              subheader={
                <Typography variant="body2" color="text.secondary">
                  {customer.type === 'corporate' ? 'شرکتی' : 'فردی'}
                </Typography>
              }
            />
            <CardContent sx={{ flexGrow: 1 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {customer.phone || 'ثبت نشده'}
                  </Typography>
                </Box>
                {customer.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon fontSize="small" color="action" />
                    <Typography variant="body2" noWrap>
                      {customer.email}
                    </Typography>
                  </Box>
                )}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {customer.city || 'نامشخص'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                  <ShoppingCartIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {customer.orderCount || 0} سفارش
                  </Typography>
                </Box>
                {customer.totalAmount && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AttachMoneyIcon fontSize="small" color="action" />
                    <Typography variant="body2">
                      {new Intl.NumberFormat('fa-IR').format(customer.totalAmount)} تومان
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
            <CardActions>
              <Chip
                label={customer.status || 'فعال'}
                color={customer.status === 'vip' ? 'warning' : customer.status === 'inactive' ? 'error' : 'success'}
                size="small"
                variant="outlined"
              />
            </CardActions>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};
