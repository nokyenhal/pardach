import { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CATALOG_FEATURE_PERMISSIONS } from '../shared/constants/roles';
import { CatalogPermissions } from '../shared/types/catalog.types';

export const useCatalogPermissions = () => {
  const { user, hasPermission } = useAuth();
  
  // TODO: Fetch from API when backend is ready
  const businessPermissions = null;
  const userPermissions = null;
  
  const permissions: CatalogPermissions = useMemo(() => {
    // Superuser has all permissions
    if (user?.is_superuser) {
      return {
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canBulkUpload: true,
        canBulkDelete: true,
        canBulkUpdate: true,
        canManageCategories: true,
        canManageFamilies: true,
        canManageTags: true,
        canApprove: true,
        canFeature: true,
        canArchive: true,
        allowedDesignTypes: [],
        restrictedDesignTypes: [],
        canEditOnlyOwn: false,
        canViewAllBusiness: true,
        canViewAllPublic: true,
        canViewDraft: true,
        canViewArchived: true,
      };
    }
    
    // Check base role permissions
    const canView = hasPermission(CATALOG_FEATURE_PERMISSIONS.CATALOG_VIEW);
    const canCreate = hasPermission(CATALOG_FEATURE_PERMISSIONS.DESIGN_CREATE);
    const canEdit = hasPermission(CATALOG_FEATURE_PERMISSIONS.DESIGN_UPDATE);
    const canDelete = hasPermission(CATALOG_FEATURE_PERMISSIONS.DESIGN_DELETE);
    const canBulkUpload = hasPermission(CATALOG_FEATURE_PERMISSIONS.BULK_UPLOAD);
    const canBulkDelete = hasPermission(CATALOG_FEATURE_PERMISSIONS.BULK_DELETE);
    const canBulkUpdate = hasPermission(CATALOG_FEATURE_PERMISSIONS.BULK_UPDATE);
    const canManageCategories = hasPermission(CATALOG_FEATURE_PERMISSIONS.CATEGORY_CREATE);
    const canManageFamilies = hasPermission(CATALOG_FEATURE_PERMISSIONS.FAMILY_CREATE);
    const canManageTags = hasPermission(CATALOG_FEATURE_PERMISSIONS.TAG_CREATE);
    const canApprove = hasPermission(CATALOG_FEATURE_PERMISSIONS.DESIGN_APPROVE);
    const canFeature = hasPermission(CATALOG_FEATURE_PERMISSIONS.DESIGN_FEATURE);
    const canArchive = hasPermission(CATALOG_FEATURE_PERMISSIONS.DESIGN_ARCHIVE);
    const canViewDraft = hasPermission(CATALOG_FEATURE_PERMISSIONS.VIEW_DRAFT_DESIGNS);
    const canViewArchived = hasPermission(CATALOG_FEATURE_PERMISSIONS.VIEW_ARCHIVED_DESIGNS);
    const canEditOnlyOwn = hasPermission(CATALOG_FEATURE_PERMISSIONS.EDIT_OWN_DESIGNS);
    const canViewAllBusiness = hasPermission(CATALOG_FEATURE_PERMISSIONS.VIEW_ALL_BUSINESS_DESIGNS);
    const canViewAllPublic = hasPermission(CATALOG_FEATURE_PERMISSIONS.VIEW_ALL_PUBLIC_DESIGNS);
    
    // Check business-level overrides
    const businessCanUpload = businessPermissions?.permissions.can_upload_designs ?? true;
    const businessCanEdit = businessPermissions?.permissions.can_edit_designs ?? true;
    const businessCanDelete = businessPermissions?.permissions.can_delete_designs ?? true;
    const businessCanManageCategories = businessPermissions?.permissions.can_manage_categories ?? true;
    const businessCanManageFamilies = businessPermissions?.permissions.can_manage_families ?? true;
    const businessCanManageTags = businessPermissions?.permissions.can_manage_tags ?? true;
    
    return {
      canView,
      canCreate: canCreate && businessCanUpload,
      canEdit: canEdit && businessCanEdit,
      canDelete: canDelete && businessCanDelete,
      canBulkUpload: canBulkUpload && (businessPermissions?.permissions.can_bulk_upload ?? false),
      canBulkDelete: canBulkDelete && (businessPermissions?.permissions.can_bulk_delete ?? false),
      canBulkUpdate: canBulkUpdate && (businessPermissions?.permissions.can_bulk_update ?? false),
      canManageCategories: canManageCategories && businessCanManageCategories,
      canManageFamilies: canManageFamilies && businessCanManageFamilies,
      canManageTags: canManageTags && businessCanManageTags,
      canApprove,
      canFeature,
      canArchive,
      allowedDesignTypes: businessPermissions?.permissions.allowed_design_types || [],
      restrictedDesignTypes: businessPermissions?.permissions.restricted_design_types || [],
      canEditOnlyOwn: businessPermissions?.permissions.can_edit_only_own ?? canEditOnlyOwn,
      canViewAllBusiness: businessPermissions?.permissions.can_view_all_business ?? canViewAllBusiness,
      canViewAllPublic: businessPermissions?.permissions.can_view_all_public ?? canViewAllPublic,
      canViewDraft: businessPermissions?.permissions.can_view_draft ?? canViewDraft,
      canViewArchived: businessPermissions?.permissions.can_view_archived ?? canViewArchived,
      maxUploadsPerDay: businessPermissions?.permissions.max_uploads_per_day,
      maxUploadsPerMonth: businessPermissions?.permissions.max_uploads_per_month,
    };
  }, [user, hasPermission, businessPermissions, userPermissions]);
  
  // Helper function to check if user can access specific design
  const canAccessDesign = (design: any): boolean => {
    if (!permissions.canView) return false;
    
    // Check design_type restrictions
    if (permissions.restrictedDesignTypes.includes(design.design_type)) {
      return false;
    }
    
    if (permissions.allowedDesignTypes.length > 0) {
      if (!permissions.allowedDesignTypes.includes(design.design_type)) {
        return false;
      }
    }
    
    // Check ownership
    if (permissions.canEditOnlyOwn && design.created_by?.id !== user?.id) {
      return false;
    }
    
    // Check business scope
    if (!permissions.canViewAllPublic && design.business?.id !== user?.business?.id) {
      return false;
    }
    
    return true;
  };
  
  const canEditDesign = (design: any): boolean => {
    if (!permissions.canEdit) return false;
    return canAccessDesign(design);
  };
  
  const canDeleteDesign = (design: any): boolean => {
    if (!permissions.canDelete) return false;
    return canAccessDesign(design);
  };
  
  const canFeatureDesign = (design: any): boolean => {
    if (!permissions.canFeature) return false;
    return canAccessDesign(design);
  };
  
  const canArchiveDesign = (design: any): boolean => {
    if (!permissions.canArchive) return false;
    return canAccessDesign(design);
  };
  
  return {
    ...permissions,
    canAccessDesign,
    canEditDesign,
    canDeleteDesign,
    canFeatureDesign,
    canArchiveDesign,
  };
};

