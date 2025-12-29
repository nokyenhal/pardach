// Types for Catalog Permission System

export interface BusinessCatalogPermission {
  id: string;
  business: string;
  role?: string;  // Optional: for role-based permissions
  user?: string;  // Optional: for user-specific permissions
  permissions: {
    // Action Permissions
    can_upload_designs: boolean;
    can_edit_designs: boolean;
    can_delete_designs: boolean;
    can_manage_categories: boolean;
    can_manage_families: boolean;
    can_manage_tags: boolean;
    can_approve_designs: boolean;
    can_bulk_upload: boolean;
    can_bulk_delete: boolean;
    can_bulk_update: boolean;
    
    // Design Type Filters
    allowed_design_types: string[];  // ['گل', 'ابزار', 'حاشیه', ...]
    restricted_design_types: string[];  // ['خاص', 'VIP', ...]
    
    // Status Filters
    can_view_draft: boolean;
    can_view_pending: boolean;
    can_view_archived: boolean;
    
    // Scope Filters
    can_edit_only_own: boolean;  // فقط طرح‌های خود
    can_view_all_business: boolean;  // فقط طرح‌های Business خود
    can_view_all_public: boolean;  // طرح‌های عمومی
    
    // Time-based Restrictions
    allowed_upload_time_range?: { start: string; end: string };
    max_uploads_per_day?: number;
    max_uploads_per_month?: number;
  };
  
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface UserCatalogPermission {
  id: string;
  user: string;
  business?: string;  // اگر Business-scope باشد
  granted_by: string;  // Admin که این مجوز را داد
  
  permissions: {
    // Override Permissions
    can_upload_vip_designs?: boolean;
    can_access_beta_features?: boolean;
    
    // Specific Access
    allowed_categories: string[];
    restricted_categories: string[];
    allowed_families: string[];
    restricted_families: string[];
    
    // Limits
    max_downloads_per_day?: number;
    max_uploads_per_day?: number;
    
    // Quality Restrictions
    min_approval_rating?: number;  // فقط طرح‌های با امتیاز بالاتر
  };
  
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CatalogAccessPolicy {
  // Role-based permission
  rolePermission: string;
  
  // Business-level permission
  businessPermission?: BusinessCatalogPermission;
  
  // User-specific permission
  userPermission?: UserCatalogPermission;
  
  // Resource attributes to check
  resourceFilters: {
    design_type?: string[];
    design_status?: string[];
    category?: string[];
    family?: string[];
    created_by?: string;
    business?: string;
    is_featured?: boolean;
    is_public?: boolean;
    approval_rating?: number;
  };
  
  // Context checks
  context?: {
    time_range?: { start: string; end: string };
    ip_address?: string;
  };
}

export interface CatalogPermissions {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canBulkUpload: boolean;
  canBulkDelete: boolean;
  canBulkUpdate: boolean;
  canManageCategories: boolean;
  canManageFamilies: boolean;
  canManageTags: boolean;
  canApprove: boolean;
  canFeature: boolean;
  canArchive: boolean;
  allowedDesignTypes: string[];
  restrictedDesignTypes: string[];
  canEditOnlyOwn: boolean;
  canViewAllBusiness: boolean;
  canViewAllPublic: boolean;
  canViewDraft: boolean;
  canViewArchived: boolean;
  maxUploadsPerDay?: number;
  maxUploadsPerMonth?: number;
}

