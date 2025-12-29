import { Box, Grid, Paper, Typography } from '@mui/material';
import {
  ShoppingCart as OrdersIcon,
  Inventory as CatalogIcon,
  People as CustomersIcon,
  Build as WorkshopIcon,
} from '@mui/icons-material';
import { StatsCards } from '../components/StatsCards';
import { RecentOrders } from '../components/RecentOrders';
import { QuickActions } from '../components/QuickActions';
import { CustomerDashboardCards } from '../components/CustomerDashboardCards';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useAuth } from '../../../contexts/AuthContext';
import { NotificationsSection } from '../components/NotificationsSection';

const DashboardPage = () => {
  const { hasRole } = useAuth();
  const isCustomer = hasRole('customer');

  return (
    <MainLayout>
      <Box>
        <Typography variant="h4" gutterBottom>
          {isCustomer ? 'خانه' : 'داشبورد'}
        </Typography>

        <Grid container spacing={3}>
          {isCustomer ? (
            <>
              {/* Customer-specific dashboard cards */}
              <Grid item xs={12}>
                <CustomerDashboardCards />
              </Grid>

              {/* Notifications section */}
              {/* Quick Actions & Notifications */}
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 2, mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    اقدامات سریع
                  </Typography>
                  <QuickActions />
                </Paper>
                <NotificationsSection />
              </Grid>

              {/* Recent Orders */}
              <Grid item xs={12} md={8}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    سفارشات اخیر من
                  </Typography>
                  <RecentOrders />
                </Paper>
              </Grid>
            </>
          ) : (
            <>
              {/* Stats Cards */}
              <Grid item xs={12}>
                <StatsCards />
              </Grid>

              {/* Recent Orders */}
              <Grid item xs={12} md={8}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    سفارشات اخیر
                  </Typography>
                  <RecentOrders />
                </Paper>
              </Grid>

              {/* Quick Actions */}
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    اقدامات سریع
                  </Typography>
                  <QuickActions />
                </Paper>
              </Grid>
            </>
          )}
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default DashboardPage;