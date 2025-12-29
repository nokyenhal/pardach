export const ROUTES = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Dashboard
  DASHBOARD: '/dashboard',

  // Orders
  ORDERS: '/orders',
  ORDERS_NEW: '/orders/new',
  ORDERS_EDIT: '/orders/:id/edit',
  ORDERS_DETAIL: '/orders/:id',

  // Catalog
  CATALOG: '/catalog',
  CATALOG_DETAIL: '/catalog/:id',
  CATALOG_UPLOAD: '/catalog/upload',

  // Sizes
  SIZES: '/sizes',
  SIZES_NEW: '/sizes/new',
  SIZES_EDIT: '/sizes/:id/edit',

  // Sets
  SETS: '/sets',
  SETS_NEW: '/sets/new',
  SETS_EDIT: '/sets/:id/edit',

  // Workshop
  WORKSHOP: '/workshop',
  WORKSHOP_TASKS: '/workshop/tasks',
  WORKSHOP_TASK_DETAIL: '/workshop/tasks/:id',

  // Customers
  CUSTOMERS: '/customers',
  CUSTOMERS_NEW: '/customers/new',
  CUSTOMERS_EDIT: '/customers/:id/edit',
  CUSTOMERS_DETAIL: '/customers/:id',

  // Settings
  SETTINGS: '/settings',
  PROFILE: '/profile',
} as const;

export const NAVIGATION_ITEMS = [
  {
    label: 'داشبورد',
    path: ROUTES.DASHBOARD,
    icon: 'Dashboard',
  },
  {
    label: 'سفارشات',
    path: ROUTES.ORDERS,
    icon: 'ShoppingCart',
  },
  {
    label: 'کاتالوگ طرح‌ها',
    path: ROUTES.CATALOG,
    icon: 'Inventory',
  },
  {
    label: 'اندازه‌ها',
    path: ROUTES.SIZES,
    icon: 'Straighten',
  },
  {
    label: 'ست‌ها',
    path: ROUTES.SETS,
    icon: 'Category',
  },
  {
    label: 'کارگاه',
    path: ROUTES.WORKSHOP,
    icon: 'Build',
  },
  {
    label: 'مشتریان',
    path: ROUTES.CUSTOMERS,
    icon: 'People',
  },
] as const;
