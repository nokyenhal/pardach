export const ROLES = {
  ADMIN: 'admin',
  BUSINESS_OWNER: 'business_owner',
  SET_DESIGNER: 'set_designer',
  CUSTOMER: 'customer',
  OPERATOR: 'operator',
  WORKSHOP_MANAGER: 'workshop_manager',
  WORKSHOP_OPERATOR: 'workshop_operator',
  PRINTER: 'printer',
  QC_INSPECTOR: 'qc_inspector',
  PACKER: 'packer',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.ADMIN]: 'مدیر سیستم',
  [ROLES.BUSINESS_OWNER]: 'مدیر کارگاه چاپ',
  [ROLES.SET_DESIGNER]: 'ست‌بند',
  [ROLES.CUSTOMER]: 'مشتری',
  [ROLES.OPERATOR]: 'اپراتور',
  [ROLES.WORKSHOP_MANAGER]: 'مدیر کارگاه',
  [ROLES.WORKSHOP_OPERATOR]: 'اپراتور کارگاه',
  [ROLES.PRINTER]: 'چاپ‌کار',
  [ROLES.QC_INSPECTOR]: 'کنترل کیفیت',
  [ROLES.PACKER]: 'بسته‌بندی‌کار',
};

// Base Permissions - Default برای هر نقش
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  [ROLES.ADMIN]: [
    // User Management
    'users:read', 'users:write', 'users:delete',
    'roles:read', 'roles:write', 'roles:delete',
    'businesses:read', 'businesses:write', 'businesses:delete',

    // Catalog - Full Access
    'catalog:*',
    'designs:*',
    'categories:*',
    'families:*',
    'tags:*',

    // Orders
    'orders:read', 'orders:write', 'orders:delete',

    // Reports & Analytics
    'reports:read', 'analytics:read',
    'settings:read', 'settings:write',
  ],

  [ROLES.BUSINESS_OWNER]: [
    'catalog:read',
    'designs:read', 'designs:write', 'designs:delete',
    'categories:read', 'categories:write',
    'families:read', 'families:write',
    'tags:read', 'tags:write',
    'orders:read', 'orders:write',
    'customers:read', 'customers:write',
    'workshop:read', 'workshop:write',
  ],

  [ROLES.SET_DESIGNER]: [
    'catalog:read',
    'designs:read', 'designs:write',
    'categories:read',
    'families:read',
    'tags:read', 'tags:write',
    'orders:read',
  ],

  [ROLES.WORKSHOP_MANAGER]: [
    'catalog:read',
    'designs:read',
    'categories:read',
    'families:read',
    'tags:read',
    'orders:read', 'orders:write',
    'customers:read',
  ],

  [ROLES.WORKSHOP_OPERATOR]: [
    'catalog:read',
    'designs:read',
    'orders:read',
  ],

  [ROLES.OPERATOR]: [
    'catalog:read',
    'designs:read',
    'categories:read',
    'families:read',
    'tags:read',
    'orders:read',
  ],

  [ROLES.PRINTER]: [
    'orders:read',
  ],

  [ROLES.QC_INSPECTOR]: [
    'orders:read',
  ],

  [ROLES.PACKER]: [
    'orders:read',
  ],

  [ROLES.CUSTOMER]: [
    'catalog:read',
    'designs:read',
    'orders:read', 'orders:write',
  ],
};

// Detailed Feature Permissions
export const CATALOG_FEATURE_PERMISSIONS = {
  // View Permissions
  CATALOG_VIEW: 'catalog:read',
  CATALOG_SEARCH: 'catalog:search',
  CATALOG_FILTER: 'catalog:filter',
  CATALOG_EXPORT: 'catalog:export',

  // Design CRUD
  DESIGN_CREATE: 'designs:create',
  DESIGN_READ: 'designs:read',
  DESIGN_UPDATE: 'designs:update',
  DESIGN_DELETE: 'designs:delete',
  DESIGN_APPROVE: 'designs:approve',
  DESIGN_REJECT: 'designs:reject',
  DESIGN_FEATURE: 'designs:feature',
  DESIGN_ARCHIVE: 'designs:archive',

  // Bulk Operations
  BULK_UPLOAD: 'designs:bulk_upload',
  BULK_DELETE: 'designs:bulk_delete',
  BULK_UPDATE: 'designs:bulk_update',
  BULK_APPROVE: 'designs:bulk_approve',

  // Category Management
  CATEGORY_CREATE: 'categories:create',
  CATEGORY_READ: 'categories:read',
  CATEGORY_UPDATE: 'categories:update',
  CATEGORY_DELETE: 'categories:delete',

  // Family Management
  FAMILY_CREATE: 'families:create',
  FAMILY_READ: 'families:read',
  FAMILY_UPDATE: 'families:update',
  FAMILY_DELETE: 'families:delete',

  // Tag Management
  TAG_CREATE: 'tags:create',
  TAG_READ: 'tags:read',
  TAG_UPDATE: 'tags:update',
  TAG_DELETE: 'tags:delete',

  // Special Access
  VIEW_DRAFT_DESIGNS: 'designs:view_draft',
  VIEW_ARCHIVED_DESIGNS: 'designs:view_archived',
  VIEW_ALL_BUSINESS_DESIGNS: 'designs:view_all_business',
  VIEW_ALL_PUBLIC_DESIGNS: 'designs:view_all_public',
  EDIT_OWN_DESIGNS: 'designs:edit_own',
  EDIT_ALL_DESIGNS: 'designs:edit_all',
} as const;