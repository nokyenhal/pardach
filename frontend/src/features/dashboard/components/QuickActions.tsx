import { Box, Button, Grid } from '@mui/material';
import {
  Add as AddIcon,
  ShoppingCart as OrdersIcon,
  Inventory as CatalogIcon,
  People as CustomersIcon,
  Build as WorkshopIcon,
  Assignment as TasksIcon,
  Payment as PaymentIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';

interface QuickAction {
  label: string;
  icon: React.ReactNode;
  color: string;
  onClick: () => void;
  roles?: string[]; // نقش‌های مجاز
  adminOnly?: boolean; // فقط برای admin
}

export const QuickActions = () => {
  const navigate = useNavigate();
  const { hasRole, user } = useAuth();
  const isSuperuser = user?.is_superuser;

  const allActions: QuickAction[] = [
    {
      label: 'سفارش جدید',
      icon: <AddIcon />,
      color: 'primary',
      onClick: () => navigate('/orders/new'),
      roles: ['admin', 'business_owner', 'customer'],
    },
    {
      label: 'مشاهده سفارشات',
      icon: <OrdersIcon />,
      color: 'secondary',
      onClick: () => navigate('/orders'),
    },
    {
      label: 'وظایف طراحی',
      icon: <TasksIcon />,
      color: 'secondary',
      onClick: () => navigate('/design/tasks'),
      roles: ['set_designer'],
    },
    {
      label: 'کاتالوگ طرح‌ها',
      icon: <CatalogIcon />,
      color: 'success',
      onClick: () => navigate('/catalog'),
    },
    {
      label: 'مشتریان',
      icon: <CustomersIcon />,
      color: 'warning',
      onClick: () => navigate('/customers'),
      roles: ['admin', 'business_owner', 'operator'],
    },
    {
      label: 'کارگاه',
      icon: <WorkshopIcon />,
      color: 'info',
      onClick: () => navigate('/workshop'),
      roles: ['admin', 'business_owner', 'operator'],
    },
    {
      label: 'پرداخت‌ها',
      icon: <PaymentIcon />,
      color: 'info',
      onClick: () => navigate('/payments'),
      roles: ['customer', 'admin', 'business_owner'],
    },
    {
      label: 'مدیریت کاربران',
      icon: <AdminIcon />,
      color: 'error',
      onClick: () => navigate('/admin/users'),
      adminOnly: true,
    },
  ];

  // فیلتر کردن اقدامات بر اساس نقش
  const getFilteredActions = (): QuickAction[] => {
    const userRole = user?.current_role?.name;
    
    // Superuser همه اقدامات را می‌بیند
    if (isSuperuser) {
      return allActions;
    }
    
    if (!userRole) return [];

    return allActions.filter((action) => {
      // اگر adminOnly باشد، فقط برای admin نمایش داده می‌شود
      if (action.adminOnly) {
        return hasRole('admin');
      }
      
      // اگر roles تعریف شده باشد، بررسی می‌شود
      if (action.roles && action.roles.length > 0) {
        return action.roles.includes(userRole);
      }
      
      // اگر roles تعریف نشده باشد، برای همه قابل دسترسی است
      return true;
    });
  };

  const actions = getFilteredActions();

  return (
    <Box>
      <Grid container spacing={1}>
        {actions.length === 0 ? (
          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', py: 2, color: 'text.secondary' }}>
              هیچ اقدام سریعی در دسترس نیست
            </Box>
          </Grid>
        ) : (
          actions.map((action, index) => (
            <Grid item xs={12} key={index}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={action.icon}
                color={action.color as any}
                onClick={action.onClick}
                sx={{ mb: 1 }}
              >
                {action.label}
              </Button>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
};
