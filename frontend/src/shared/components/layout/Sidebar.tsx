import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  Chip,
  Collapse, // اضافه کردن
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  ShoppingCart as OrdersIcon,
  Inventory as CatalogIcon,
  Straighten as SizesIcon,
  Category as SetsIcon,
  Build as WorkshopIcon,
  People as CustomersIcon,
  Settings as SettingsIcon,
  AdminPanelSettings as AdminIcon,
  Assignment as TasksIcon,
  Payment as PaymentIcon,
  CloudUpload as CloudUploadIcon,
  Category as CategoryIcon,
  Group as FamilyIcon,
  Label as LabelIcon,
  Person as PersonIcon,
  Assessment as ReportsIcon,
  CreditCard as PaymentManagementIcon,
  NotificationImportant as NotificationCenterIcon,
  Chat as CommunicationIcon,
  ExpandLess, // اضافه کردن
  ExpandMore, // اضافه کردن
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUIStore } from '../../../app/store/ui';
import { useAuth } from '../../../contexts/AuthContext';
import { useState } from 'react'; // اضافه کردن

interface NavigationItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  roles?: string[];
  adminOnly?: boolean;
  section?: string;
  children?: NavigationItem[]; // اضافه کردن برای submenu
}

const allNavigationItems: NavigationItem[] = [
  // بخش عملیاتی (Operational)
  { label: 'داشبورد', icon: <DashboardIcon />, path: '/dashboard', section: 'operational' },
  { label: 'سفارشات', icon: <OrdersIcon />, path: '/orders', section: 'operational' },
  { label: 'سفارش جدید', icon: <OrdersIcon />, path: '/orders/new', roles: ['admin', 'business_owner', 'customer'], section: 'operational' },
  { label: 'وظایف طراحی', icon: <TasksIcon />, path: '/design/tasks', roles: ['set_designer'], section: 'operational' },
  { label: 'سفارشات ست‌بندی', icon: <TasksIcon />, path: '/designer/orders', roles: ['set_designer'], section: 'operational' },
  
  // بخش کاتالوگ - تجمیع شده با submenu
  {
    label: 'کاتالوگ',
    icon: <CatalogIcon />,
    path: '/catalog',
    section: 'operational',
    children: [
      {
        label: 'مشاهده طرح‌ها',
        icon: <CatalogIcon />,
        path: '/catalog',
        roles: ['admin', 'business_owner', 'designer', 'workshop', 'operator', 'customer'],
      },
      {
        label: 'آپلود انبوه',
        icon: <CloudUploadIcon />,
        path: '/catalog/upload',
        roles: ['admin', 'business_owner', 'designer'],
      },
      {
        label: 'مدیریت دسته‌بندی‌ها',
        icon: <CategoryIcon />,
        path: '/catalog/categories',
        roles: ['admin', 'business_owner', 'designer'],
      },
      {
        label: 'مدیریت خانواده‌ها',
        icon: <FamilyIcon />,
        path: '/catalog/families',
        roles: ['admin', 'business_owner', 'designer'],
      },
      {
        label: 'مدیریت تگ‌ها',
        icon: <LabelIcon />,
        path: '/catalog/tags',
        roles: ['admin', 'business_owner', 'designer'],
      },
    ],
  },
  
  { label: 'اندازه‌ها', icon: <SizesIcon />, path: '/sizes', roles: ['admin', 'business_owner'], section: 'operational' },
  { label: 'ست‌ها', icon: <SetsIcon />, path: '/sets', section: 'operational' },
  { label: 'کارگاه', icon: <WorkshopIcon />, path: '/workshop', roles: ['admin', 'business_owner', 'operator'], section: 'operational' },
  { label: 'مشتریان', icon: <CustomersIcon />, path: '/customers', roles: ['admin', 'business_owner', 'operator'], section: 'operational' },
  { label: 'پرداخت‌ها', icon: <PaymentIcon />, path: '/payments', roles: ['customer', 'admin', 'business_owner'], section: 'operational' },
  
  // بخش مدیریت (Management) - فقط Admin
  { label: 'مدیریت کاربران', icon: <AdminIcon />, path: '/admin/users', adminOnly: true, section: 'management' },
  { label: 'مدیریت نقش‌ها', icon: <AdminIcon />, path: '/admin/roles', adminOnly: true, section: 'management' },
  { label: 'مدیریت کسب‌وکارها', icon: <AdminIcon />, path: '/admin/businesses', adminOnly: true, section: 'management' },
  { label: 'مدیریت پرداخت‌ها', icon: <PaymentManagementIcon />, path: '/admin/payments', adminOnly: true, section: 'management' },
  { label: 'لاگ‌های سیستم', icon: <AdminIcon />, path: '/admin/audit-logs', adminOnly: true, section: 'management' },
  { label: 'گزارشات', icon: <ReportsIcon />, path: '/reports', adminOnly: true, section: 'management' },
  { label: 'تحلیل و آمار', icon: <AdminIcon />, path: '/analytics', adminOnly: true, section: 'management' },
];

const settingsItems = [
  { label: 'پروفایل', icon: <PersonIcon />, path: '/profile' },
  { label: 'مرکز اعلان‌ها', icon: <NotificationCenterIcon />, path: '/notifications' },
  { label: 'مرکز ارتباطات', icon: <CommunicationIcon />, path: '/communication' },
  { label: 'تنظیمات', icon: <SettingsIcon />, path: '/notifications/settings' },
];

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSidebarOpen } = useUIStore();
  const { hasRole, user } = useAuth();
  
  // State برای مدیریت expand/collapse منوهای تو در تو
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>(() => {
    // اگر در یکی از صفحات کاتالوگ هستیم، منوی کاتالوگ را باز نگه دار
    const path = location.pathname;
    if (path.startsWith('/catalog')) {
      return { catalog: true };
    }
    return {};
  });

  // تابع برای toggle کردن منوی expandable
  const handleToggleMenu = (menuKey: string) => {
    setOpenMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey],
    }));
  };

  // فیلتر کردن آیتم‌های منو بر اساس نقش
  const getFilteredNavigationItems = (): NavigationItem[] => {
    const isSuperuser = user?.is_superuser;
    
    return allNavigationItems.filter(item => {
      // فیلتر بر اساس adminOnly
      if (item.adminOnly && !isSuperuser) {
        return false;
      }

      // فیلتر بر اساس roles
      if (item.roles && !isSuperuser) {
        const hasAccess = item.roles.some(role => hasRole(role));
        if (!hasAccess) {
          // بررسی کنید آیا یکی از children قابل دسترسی است
          if (item.children) {
            const hasAccessibleChild = item.children.some(child => {
              if (child.adminOnly && !isSuperuser) return false;
              if (child.roles) {
                return child.roles.some(role => hasRole(role));
              }
              return true;
            });
            return hasAccessibleChild;
          }
          return false;
        }
      }

      // اگر children دارد، فیلتر کردن children
      if (item.children) {
        item.children = item.children.filter(child => {
          if (child.adminOnly && !isSuperuser) return false;
          if (child.roles && !isSuperuser) {
            return child.roles.some(role => hasRole(role));
          }
          return true;
        });
        // اگر هیچ child قابل دسترسی باقی نماند، خود آیتم را هم نمایش نده
        return item.children.length > 0;
      }

      return true;
    });
  };

  // بررسی آیا path فعلی در children یک آیتم است
  const isActiveChild = (item: NavigationItem): boolean => {
    if (item.children) {
      return item.children.some(child => location.pathname === child.path || location.pathname.startsWith(child.path + '/'));
    }
    return false;
  };

  // بررسی آیا آیتم انتخاب شده است
  const isItemActive = (item: NavigationItem): boolean => {
    if (item.children) {
      return isActiveChild(item);
    }
    return location.pathname === item.path || location.pathname.startsWith(item.path + '/');
  };

  const filteredItems = getFilteredNavigationItems();

  const renderNavItem = (item: NavigationItem, key: string) => {
    const isActive = isItemActive(item);
    const menuKey = item.label.toLowerCase().replace(/\s+/g, '_');

    if (item.children && item.children.length > 0) {
      // آیتم با submenu
      const isOpen = openMenus[menuKey] ?? false;
      
      return (
        <Box key={key}>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => {
                handleToggleMenu(menuKey);
                // اگر بسته بود و باز شد، به صفحه اصلی navigate کنید
                if (!isOpen) {
                  navigate(item.path);
                }
              }}
              selected={isActive}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'primary.light',
                  '&:hover': {
                    backgroundColor: 'primary.light',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ color: isActive ? 'primary.main' : 'inherit' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
              {isOpen ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>
          </ListItem>
          
          <Collapse in={isOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding sx={{ pr: 4 }}>
              {item.children.map((child, index) => {
                const childIsActive = location.pathname === child.path || location.pathname.startsWith(child.path + '/');
                return (
                  <ListItem key={`${key}-child-${index}`} disablePadding>
                    <ListItemButton
                      onClick={() => {
                        navigate(child.path);
                        setSidebarOpen(false); // برای mobile بستن sidebar
                      }}
                      selected={childIsActive}
                      sx={{
                        borderRadius: 1,
                        mb: 0.5,
                        '&.Mui-selected': {
                          backgroundColor: 'primary.light',
                          '&:hover': {
                            backgroundColor: 'primary.light',
                          },
                        },
                      }}
                    >
                      <ListItemIcon sx={{ 
                        minWidth: 36,
                        color: childIsActive ? 'primary.main' : 'inherit' 
                      }}>
                        {child.icon}
                      </ListItemIcon>
                      <ListItemText primary={child.label} />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Collapse>
        </Box>
      );
    }

    // آیتم ساده بدون submenu
    return (
      <ListItem key={key} disablePadding>
        <ListItemButton
          onClick={() => {
            navigate(item.path);
            setSidebarOpen(false); // برای mobile بستن sidebar
          }}
          selected={isActive}
          sx={{
            '&.Mui-selected': {
              backgroundColor: 'primary.light',
              '&:hover': {
                backgroundColor: 'primary.light',
              },
            },
          }}
        >
          <ListItemIcon sx={{ color: isActive ? 'primary.main' : 'inherit' }}>
            {item.icon}
          </ListItemIcon>
          <ListItemText primary={item.label} />
        </ListItemButton>
      </ListItem>
    );
  };

  return (
    <Box sx={{ width: 280, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" noWrap>
          سامانه پرداچ
        </Typography>
        {user && (
          <Typography variant="caption" color="text.secondary">
            {user.first_name} {user.last_name}
          </Typography>
        )}
      </Box>

      {/* Navigation Items */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {/* بخش عملیاتی */}
        <Box>
          <Typography variant="overline" sx={{ px: 2, py: 1, display: 'block', color: 'text.secondary' }}>
            عملیاتی
          </Typography>
          <List>
            {filteredItems
              .filter(item => item.section === 'operational')
              .map((item, index) => renderNavItem(item, `operational-${index}`))}
          </List>
        </Box>

        <Divider />

        {/* بخش مدیریت */}
        {user?.is_superuser && (
          <Box>
            <Typography variant="overline" sx={{ px: 2, py: 1, display: 'block', color: 'text.secondary' }}>
              مدیریت
            </Typography>
            <List>
              {filteredItems
                .filter(item => item.section === 'management')
                .map((item, index) => renderNavItem(item, `management-${index}`))}
            </List>
          </Box>
        )}
      </Box>

      <Divider />

      {/* Settings */}
      <Box>
        <List>
          {settingsItems.map((item, index) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <ListItem key={`settings-${index}`} disablePadding>
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    setSidebarOpen(false);
                  }}
                  selected={isActive}
                  sx={{
                    '&.Mui-selected': {
                      backgroundColor: 'primary.light',
                      '&:hover': {
                        backgroundColor: 'primary.light',
                      },
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: isActive ? 'primary.main' : 'inherit' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );
};
