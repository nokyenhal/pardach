import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  ShoppingCart as OrdersIcon,
  HourglassEmpty as PendingIcon,
  DesignServices as DesignIcon,
  Print as PrintIcon,
  LocalShipping as DeliveryIcon,
  CheckCircle as CompletedIcon,
} from '@mui/icons-material';

interface OrderStatusOverviewProps {
  orders: any[];
  title?: string;
}

export const OrderStatusOverview: React.FC<OrderStatusOverviewProps> = ({
  orders,
  title = 'وضعیت سفارشات',
}) => {
  // شمارش سفارشات بر اساس وضعیت
  const statusCounts = {
    draft: orders.filter((o) => o.status === 'draft').length,
    submitted: orders.filter((o) => o.status === 'submitted').length,
    assigned: orders.filter((o) => o.status === 'assigned').length,
    designing: orders.filter((o) => o.status === 'designing').length,
    ready_to_print: orders.filter((o) => o.status === 'ready_to_print').length,
    printed: orders.filter((o) => o.status === 'printed').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };

  const totalOrders = orders.length;
  const activeOrders = totalOrders - statusCounts.delivered - statusCounts.cancelled;
  const completionRate = totalOrders > 0 
    ? Math.round(((statusCounts.delivered / totalOrders) * 100)) 
    : 0;

  const statusCards = [
    {
      label: 'پیش‌نویس',
      count: statusCounts.draft,
      icon: <OrdersIcon sx={{ fontSize: 40 }} />,
      color: '#9e9e9e',
      status: 'draft',
    },
    {
      label: 'ثبت شده',
      count: statusCounts.submitted,
      icon: <PendingIcon sx={{ fontSize: 40 }} />,
      color: '#2196f3',
      status: 'submitted',
    },
    {
      label: 'تخصیص یافته',
      count: statusCounts.assigned,
      icon: <DesignIcon sx={{ fontSize: 40 }} />,
      color: '#ff9800',
      status: 'assigned',
    },
    {
      label: 'در حال طراحی',
      count: statusCounts.designing,
      icon: <DesignIcon sx={{ fontSize: 40 }} />,
      color: '#ff9800',
      status: 'designing',
    },
    {
      label: 'آماده چاپ',
      count: statusCounts.ready_to_print,
      icon: <PrintIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      status: 'ready_to_print',
    },
    {
      label: 'چاپ شده',
      count: statusCounts.printed,
      icon: <PrintIcon sx={{ fontSize: 40 }} />,
      color: '#2196f3',
      status: 'printed',
    },
    {
      label: 'تحویل شده',
      count: statusCounts.delivered,
      icon: <DeliveryIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      status: 'delivered',
    },
    {
      label: 'لغو شده',
      count: statusCounts.cancelled,
      icon: <CompletedIcon sx={{ fontSize: 40 }} />,
      color: '#f44336',
      status: 'cancelled',
    },
  ];

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
        {title}
      </Typography>

      {/* آمار کلی */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                کل سفارشات
              </Typography>
              <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                {totalOrders}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                سفارشات فعال
              </Typography>
              <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                {activeOrders}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                نرخ تکمیل
              </Typography>
              <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                {completionRate}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={completionRate} 
                sx={{ mt: 1, height: 6, borderRadius: 3 }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                در انتظار اقدام
              </Typography>
              <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                {statusCounts.ready_to_print + statusCounts.assigned}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* کارت‌های وضعیت */}
      <Grid container spacing={2}>
        {statusCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.status}>
            <Card
              sx={{
                height: '100%',
                border: card.count > 0 ? `2px solid ${card.color}` : '1px solid #e0e0e0',
                transition: 'all 0.3s',
                '&:hover': {
                  boxShadow: 4,
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ color: card.color, mr: 2 }}>
                    {card.icon}
                  </Box>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                    {card.count}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {card.label}
                </Typography>
                {card.count > 0 && (
                  <Chip
                    label={`${Math.round((card.count / totalOrders) * 100)}%`}
                    size="small"
                    sx={{ mt: 1, bgcolor: `${card.color}20`, color: card.color }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

