import { ReactNode } from 'react';
import { Box, BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import {
  Dashboard as DashboardIcon,
  ShoppingCart as OrdersIcon,
  Inventory as CatalogIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useUIStore } from '../store/ui';
import { useNavigate, useLocation } from 'react-router-dom';

interface MobileLayoutProps {
  children: ReactNode;
}

const navigationItems = [
  { label: 'خانه', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'کاتالوگ', icon: <CatalogIcon />, path: '/catalog' },
  { label: 'سفارش‌ها', icon: <OrdersIcon />, path: '/orders' },
  { label: 'پروفایل', icon: <PersonIcon />, path: '/profile' },
];

export const MobileLayout = ({ children }: MobileLayoutProps) => {
  const { activeTab, setActiveTab } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
    navigate(newValue);
  };

  const getCurrentTab = () => {
    const currentPath = location.pathname;
    const item = navigationItems.find(item => item.path === currentPath);
    return item ? currentPath : '/dashboard';
  };

  return (
    <Box sx={{ pb: 7 }}>
      {/* Main Content */}
      <Box sx={{ minHeight: 'calc(100vh - 56px)' }}>
        {children}
      </Box>

      {/* Bottom Navigation */}
      <Paper
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
        }}
        elevation={3}
      >
        <BottomNavigation
          value={getCurrentTab()}
          onChange={handleTabChange}
          showLabels
        >
          {navigationItems.map((item) => (
            <BottomNavigationAction
              key={item.path}
              label={item.label}
              value={item.path}
              icon={item.icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
};
