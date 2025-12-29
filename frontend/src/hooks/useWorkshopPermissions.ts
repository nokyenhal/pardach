import React from 'react';
import { useAuth } from '../contexts/AuthContext';

// Workshop Permission Types
export type WorkshopPermission = 
  | 'workshop.view'
  | 'workshop.create'
  | 'workshop.update'
  | 'workshop.delete'
  | 'workshop.manage_staff'
  | 'work_order.view'
  | 'work_order.create'
  | 'work_order.update'
  | 'work_order.delete'
  | 'work_order.assign'
  | 'work_order.start'
  | 'work_order.complete'
  | 'work_order.cancel'
  | 'task.view'
  | 'task.create'
  | 'task.update'
  | 'task.delete'
  | 'task.assign'
  | 'task.start'
  | 'task.complete'
  | 'task.fail'
  | 'print_process.view'
  | 'print_process.create'
  | 'print_process.update'
  | 'print_process.delete'
  | 'print_process.start'
  | 'print_process.complete'
  | 'print_process.fail'
  | 'customer.view'
  | 'customer.create'
  | 'customer.update'
  | 'customer.delete'
  | 'task_file.view'
  | 'task_file.upload'
  | 'task_file.delete'
  | 'task_file.download'
  | 'task_report.view'
  | 'task_report.create'
  | 'task_report.update'
  | 'task_report.delete'
  | 'business.view'
  | 'business.create'
  | 'business.update'
  | 'business.delete'
  | 'business.manage_users';

// Role-based permissions mapping
const WORKSHOP_PERMISSIONS: Record<string, WorkshopPermission[]> = {
  'workshop_owner': [
    'workshop.view', 'workshop.create', 'workshop.update', 'workshop.delete', 'workshop.manage_staff',
    'work_order.view', 'work_order.create', 'work_order.update', 'work_order.delete', 'work_order.assign', 'work_order.start', 'work_order.complete', 'work_order.cancel',
    'task.view', 'task.create', 'task.update', 'task.delete', 'task.assign', 'task.start', 'task.complete', 'task.fail',
    'print_process.view', 'print_process.create', 'print_process.update', 'print_process.delete', 'print_process.start', 'print_process.complete', 'print_process.fail',
    'customer.view', 'customer.create', 'customer.update', 'customer.delete',
    'task_file.view', 'task_file.upload', 'task_file.delete', 'task_file.download',
    'task_report.view', 'task_report.create', 'task_report.update', 'task_report.delete',
    'business.view', 'business.create', 'business.update', 'business.delete', 'business.manage_users'
  ],
  'workshop_manager': [
    'workshop.view', 'workshop.update', 'workshop.manage_staff',
    'work_order.view', 'work_order.create', 'work_order.update', 'work_order.assign', 'work_order.start', 'work_order.complete', 'work_order.cancel',
    'task.view', 'task.create', 'task.update', 'task.assign', 'task.start', 'task.complete', 'task.fail',
    'print_process.view', 'print_process.create', 'print_process.update', 'print_process.start', 'print_process.complete', 'print_process.fail',
    'customer.view', 'customer.create', 'customer.update', 'customer.delete',
    'task_file.view', 'task_file.upload', 'task_file.delete', 'task_file.download',
    'task_report.view', 'task_report.create', 'task_report.update', 'task_report.delete'
  ],
  'workshop_operator': [
    'workshop.view',
    'work_order.view', 'work_order.update', 'work_order.start', 'work_order.complete',
    'task.view', 'task.update', 'task.start', 'task.complete', 'task.fail',
    'print_process.view', 'print_process.start', 'print_process.complete', 'print_process.fail',
    'customer.view',
    'task_file.view', 'task_file.upload', 'task_file.download',
    'task_report.view', 'task_report.create', 'task_report.update'
  ],
  'workshop_member': [
    'workshop.view',
    'work_order.view',
    'task.view', 'task.update', 'task.start', 'task.complete',
    'print_process.view',
    'customer.view',
    'task_file.view', 'task_file.upload', 'task_file.download',
    'task_report.view', 'task_report.create'
  ],
  'business_owner': [
    'business.view', 'business.create', 'business.update', 'business.delete', 'business.manage_users',
    'workshop.view', 'workshop.create', 'workshop.update', 'workshop.delete', 'workshop.manage_staff',
    'work_order.view', 'work_order.create', 'work_order.update', 'work_order.delete', 'work_order.assign', 'work_order.start', 'work_order.complete', 'work_order.cancel',
    'task.view', 'task.create', 'task.update', 'task.delete', 'task.assign', 'task.start', 'task.complete', 'task.fail',
    'print_process.view', 'print_process.create', 'print_process.update', 'print_process.delete', 'print_process.start', 'print_process.complete', 'print_process.fail',
    'customer.view', 'customer.create', 'customer.update', 'customer.delete',
    'task_file.view', 'task_file.upload', 'task_file.delete', 'task_file.download',
    'task_report.view', 'task_report.create', 'task_report.update', 'task_report.delete'
  ],
  'business_manager': [
    'business.view', 'business.update', 'business.manage_users',
    'workshop.view', 'workshop.create', 'workshop.update', 'workshop.manage_staff',
    'work_order.view', 'work_order.create', 'work_order.update', 'work_order.assign', 'work_order.start', 'work_order.complete', 'work_order.cancel',
    'task.view', 'task.create', 'task.update', 'task.assign', 'task.start', 'task.complete', 'task.fail',
    'print_process.view', 'print_process.create', 'print_process.update', 'print_process.start', 'print_process.complete', 'print_process.fail',
    'customer.view', 'customer.create', 'customer.update', 'customer.delete',
    'task_file.view', 'task_file.upload', 'task_file.delete', 'task_file.download',
    'task_report.view', 'task_report.create', 'task_report.update', 'task_report.delete'
  ],
  'business_employee': [
    'business.view',
    'workshop.view',
    'work_order.view', 'work_order.update', 'work_order.start', 'work_order.complete',
    'task.view', 'task.update', 'task.start', 'task.complete', 'task.fail',
    'print_process.view', 'print_process.start', 'print_process.complete', 'print_process.fail',
    'customer.view',
    'task_file.view', 'task_file.upload', 'task_file.download',
    'task_report.view', 'task_report.create', 'task_report.update'
  ]
};

// Hook for checking workshop permissions
export const useWorkshopPermissions = () => {
  const { user } = useAuth();

  const hasPermission = (permission: WorkshopPermission): boolean => {
    if (!user?.current_role?.name) return false;
    
    const rolePermissions = WORKSHOP_PERMISSIONS[user.current_role.name] || [];
    return rolePermissions.includes(permission);
  };

  const hasAnyPermission = (permissions: WorkshopPermission[]): boolean => {
    return permissions.some(permission => hasPermission(permission));
  };

  const hasAllPermissions = (permissions: WorkshopPermission[]): boolean => {
    return permissions.every(permission => hasPermission(permission));
  };

  const canManageWorkshop = (): boolean => {
    return hasAnyPermission(['workshop.create', 'workshop.update', 'workshop.delete', 'workshop.manage_staff']);
  };

  const canManageWorkOrders = (): boolean => {
    return hasAnyPermission(['work_order.create', 'work_order.update', 'work_order.delete', 'work_order.assign']);
  };

  const canManageTasks = (): boolean => {
    return hasAnyPermission(['task.create', 'task.update', 'task.delete', 'task.assign']);
  };

  const canManagePrintProcesses = (): boolean => {
    return hasAnyPermission(['print_process.create', 'print_process.update', 'print_process.delete']);
  };

  const canManageCustomers = (): boolean => {
    return hasAnyPermission(['customer.create', 'customer.update', 'customer.delete']);
  };

  const canManageFiles = (): boolean => {
    return hasAnyPermission(['task_file.upload', 'task_file.delete']);
  };

  const canManageReports = (): boolean => {
    return hasAnyPermission(['task_report.create', 'task_report.update', 'task_report.delete']);
  };

  const canManageBusiness = (): boolean => {
    return hasAnyPermission(['business.create', 'business.update', 'business.delete', 'business.manage_users']);
  };

  const getRoleDisplayName = (role: string): string => {
    const roleNames: Record<string, string> = {
      'workshop_owner': 'مالک کارگاه',
      'workshop_manager': 'مدیر کارگاه',
      'workshop_operator': 'اپراتور کارگاه',
      'workshop_member': 'عضو کارگاه',
      'business_owner': 'مالک کسب‌وکار',
      'business_manager': 'مدیر کسب‌وکار',
      'business_employee': 'کارمند کسب‌وکار'
    };
    return roleNames[role] || role;
  };

  const getUserRole = (): string | null => {
    return user?.current_role?.name || null;
  };

  const getUserRoleDisplay = (): string => {
    const role = getUserRole();
    return role ? getRoleDisplayName(role) : 'کاربر';
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canManageWorkshop,
    canManageWorkOrders,
    canManageTasks,
    canManagePrintProcesses,
    canManageCustomers,
    canManageFiles,
    canManageReports,
    canManageBusiness,
    getRoleDisplayName,
    getUserRole,
    getUserRoleDisplay,
    userRole: getUserRole(),
    userRoleDisplay: getUserRoleDisplay()
  };
};

// Higher-order component for permission-based rendering
export const withWorkshopPermission = <P extends object>(
  Component: React.ComponentType<P>,
  permission: WorkshopPermission,
  Fallback?: React.ComponentType<P>
) => {
  const WrappedComponent = (props: P) => {
    const { hasPermission } = useWorkshopPermissions();
    if (hasPermission(permission)) {
      return React.createElement(Component, props as P);
    }
    if (Fallback) {
      return React.createElement(Fallback, props as P);
    }
    return null;
  };
  WrappedComponent.displayName = `withWorkshopPermission(${Component.displayName || Component.name || 'Component'})`;
  return WrappedComponent;
};

// Component for conditional rendering based on permissions
interface PermissionGateProps {
  permission: WorkshopPermission | WorkshopPermission[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAll?: boolean;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  children,
  fallback = null,
  requireAll = false
}): React.ReactElement => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useWorkshopPermissions();
  
  const hasAccess = Array.isArray(permission)
    ? requireAll ? hasAllPermissions(permission) : hasAnyPermission(permission)
    : hasPermission(permission);
  
  if (hasAccess) {
    return React.createElement(React.Fragment, null, children) as React.ReactElement;
  }
  return React.createElement(React.Fragment, null, fallback) as React.ReactElement;
};

// Hook for workshop-specific permissions
export const useWorkshopRolePermissions = (workshopId?: string) => {
  const { hasPermission, userRole } = useWorkshopPermissions();

  const canAccessWorkshop = (targetWorkshopId: string): boolean => {
    // Business owners and managers can access all workshops
    if (userRole === 'business_owner' || userRole === 'business_manager') {
      return true;
    }
    
    // Workshop staff can only access their own workshop
    if (userRole && userRole.startsWith('workshop_')) {
      // TODO: Check if user is staff of this specific workshop
      return hasPermission('workshop.view');
    }
    
    return false;
  };

  const canManageWorkshopStaff = (targetWorkshopId: string): boolean => {
    return hasPermission('workshop.manage_staff') && canAccessWorkshop(targetWorkshopId);
  };

  const canAssignWorkOrders = (targetWorkshopId: string): boolean => {
    return hasPermission('work_order.assign') && canAccessWorkshop(targetWorkshopId);
  };

  const canAssignTasks = (targetWorkshopId: string): boolean => {
    return hasPermission('task.assign') && canAccessWorkshop(targetWorkshopId);
  };

  return {
    canAccessWorkshop,
    canManageWorkshopStaff,
    canAssignWorkOrders,
    canAssignTasks
  };
};
