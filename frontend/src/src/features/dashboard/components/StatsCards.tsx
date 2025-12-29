import { Grid, Paper, Typography, Box } from '@mui/material';
import {
  ShoppingCart as OrdersIcon,
  Inventory as CatalogIcon,
  People as CustomersIcon,
  Build as WorkshopIcon,
  Assignment as TasksIcon,
  Payment as PaymentIcon,
  CheckCircle as CompletedIcon,
  HourglassEmpty,
} from '@mui/icons-material';
import { useAuth } from '../../../contexts/AuthContext';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  change?: string;
}

const StatCard = ({ title, value, icon, color, change }: StatCardProps) => (
  <Paper
    sx={{
      p: 2,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      background: `linear-gradient(135deg, ${color}20, ${color}40)`,
      border: `1px solid ${color}30`,
    }}
  >
    <Box sx={{ color, mb: 1 }}>
      {icon}
    </Box>
    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 1 }}>
      {value}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {title}
    </Typography>
    {change && (
      <Typography variant="caption" color="success.main" sx={{ mt: 1 }}>
        {change}
      </Typography>
    )}
  </Paper>
);

interface StatItem {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  change?: string;
  roles?: string[]; // نقش‌های مجاز
  adminOnly?: boolean; // فقط برای admin
}

export const StatsCards = () => {
  const { hasRole, user } = useAuth();
  const userRole = user?.current_role?.name;
  const isSuperuser = user?.is_superuser;

  // تعریف آمار برای همه نقش‌ها
  const allStats: StatItem[] = [
    // آمارهای عمومی (برای همه)
    {
      title: 'سفارشات من',
      value: '0',
      icon: <OrdersIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      change: 'آخرین به‌روزرسانی: امروز',
    },
    // آمارهای admin
    {
      title: 'سفارشات امروز',
      value: '24',
      icon: <OrdersIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      change: '+12% نسبت به دیروز',
      adminOnly: true,
    },
    {
      title: 'طرح‌های موجود',
      value: '156',
      icon: <CatalogIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
      change: '+5 طرح جدید',
      adminOnly: true,
    },
    {
      title: 'مشتریان فعال',
      value: '89',
      icon: <CustomersIcon sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
      change: '+3 مشتری جدید',
      roles: ['admin', 'business_owner'],
    },
    {
      title: 'وظایف کارگاه',
      value: '12',
      icon: <WorkshopIcon sx={{ fontSize: 40 }} />,
      color: '#9c27b0',
      change: '2 تکمیل شده',
      roles: ['admin', 'business_owner', 'operator'],
    },
    // آمارهای مشتری
    {
      title: 'سفارشات در حال انجام',
      value: '2',
      icon: <HourglassEmpty sx={{ fontSize: 40 }} />,
      color: '#ff9800',
      change: 'در انتظار تایید',
      roles: ['customer'],
    },
    {
      title: 'سفارشات تکمیل شده',
      value: '5',
      icon: <CompletedIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      change: 'این ماه',
      roles: ['customer'],
    },
    {
      title: 'پرداخت‌های اخیر',
      value: '3',
      icon: <PaymentIcon sx={{ fontSize: 40 }} />,
      color: '#2196f3',
      change: 'این ماه',
      roles: ['customer'],
    },
    // آمارهای ست‌بند
    {
      title: 'وظایف در انتظار',
      value: '5',
      icon: <HourglassEmpty sx={{ fontSize: 40 }} />,
      color: '#ff9800',
      change: 'نیاز به توجه',
      roles: ['set_designer'],
    },
    {
      title: 'وظایف در حال انجام',
      value: '3',
      icon: <TasksIcon sx={{ fontSize: 40 }} />,
      color: '#2196f3',
      change: 'در حال کار',
      roles: ['set_designer'],
    },
    {
      title: 'وظایف تکمیل شده',
      value: '12',
      icon: <CompletedIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      change: 'این ماه',
      roles: ['set_designer'],
    },
  ];

  // فیلتر کردن آمار بر اساس نقش
  const getFilteredStats = (): StatItem[] => {
    // Superuser همه آمارها را می‌بیند
    if (isSuperuser) {
      return allStats;
    }

    // اگر userRole وجود نداشت، نمایش آمارهای عمومی
    if (!userRole) {
      return allStats.filter((stat) => !stat.adminOnly && !stat.roles);
    }

    return allStats.filter((stat) => {
      // اگر adminOnly باشد، فقط برای admin نمایش داده می‌شود
      if (stat.adminOnly) {
        return hasRole('admin');
      }
      
      // اگر roles تعریف شده باشد، بررسی می‌شود
      if (stat.roles && stat.roles.length > 0) {
        return stat.roles.includes(userRole);
      }
      
      // اگر roles تعریف نشده باشد، برای همه قابل دسترسی است
      return true;
    });
  };

  const stats = getFilteredStats();

  // اگر آمار وجود نداشت، یک کارت پیش‌فرض نمایش بده
  if (stats.length === 0) {
    return (
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              آمار در دسترس نیست
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={2}>
      {stats.map((stat, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <StatCard {...stat} />
        </Grid>
      ))}
    </Grid>
  );
};
