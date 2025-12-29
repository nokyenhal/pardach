import { apiClient } from './client';

export interface LoginResponse {
  access: string;
  refresh: string;
  user: {
    id: string;
    username: string;
    email: string;
    phone?: string;
    first_name?: string;
    last_name?: string;
    avatar?: string;
    current_role?: {
      id: string;
      name: string;
      display_name: string;
      description: string;
      permissions: Array<{
        id: string;
        name: string;
        display_name: string;
        description: string;
      }>;
      custom_permissions?: string[];
    };
    business?: {
      id: string;
      name: string;
      code: string;
      description: string;
      address?: string;
      phone?: string;
      email?: string;
      is_active: boolean;
    };
    permissions?: {
      boolean?: {
        can_create_orders: boolean;
        can_assign_set_designers: boolean;
        can_approve_set_designs: boolean;
        can_manage_templates: boolean;
        can_view_all_orders: boolean;
        can_manage_users: boolean;
      };
      custom?: string[];
    };
    is_active?: boolean;
    is_staff?: boolean;
    is_superuser?: boolean;
    is_verified: boolean;
    email_verified: boolean;
    phone_verified: boolean;
    created_at: string;
    updated_at: string;
  };
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

// حذف تعریف تکراری RegisterData

export interface ChangePasswordData {
  current_password: string;
  new_password: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  avatar?: string;
  current_role: {
    id: string;
    name: string;
    display_name: string;
    description: string;
    permissions: Array<{
      id: string;
      name: string;
      display_name: string;
      description: string;
    }>;
    custom_permissions?: string[];  // New: Frontend format permissions
  };
  business?: {
    id: string;
    name: string;
    code: string;
    description: string;
    address?: string;
    phone?: string;
    email?: string;
    is_active: boolean;
  };
  permissions?: {
    boolean?: {
      can_create_orders: boolean;
      can_assign_set_designers: boolean;
      can_approve_set_designs: boolean;
      can_manage_templates: boolean;
      can_view_all_orders: boolean;
      can_manage_users: boolean;
    };
    custom?: string[];
  };
  is_verified: boolean;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Role {
  id: string;
  name: string;
  display_name: string;
  description: string;
  permissions: Array<{
    id: string;
    name: string;
    display_name: string;
    description: string;
  }>;
  custom_permissions?: string[];
}

export interface Business {
  id: string;
  name: string;
  code: string;
  description: string;
  address?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  avatar?: string;
  current_role?: Role;
  business?: Business;
  permissions?: {
    boolean?: {
      can_create_orders: boolean;
      can_assign_set_designers: boolean;
      can_approve_set_designs: boolean;
      can_manage_templates: boolean;
      can_view_all_orders: boolean;
      can_manage_users: boolean;
    };
    custom?: string[];
  };
  is_active?: boolean;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_verified: boolean;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessPermission {
  id: string;
  user: string;
  business: string;
  permission: string;
  granted_by: string;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
}

export interface AccessLog {
  id: string;
  user: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  ip_address?: string;
  user_agent?: string;
  success: boolean;
  created_at: string;
}

// Auth API
export const authApi = {
  // Authentication
  login: (credentials: LoginCredentials) => {
    return apiClient.post<LoginResponse>('/auth/login/', credentials);
  },

  logout: () => {
    return apiClient.post('/auth/logout/');
  },

  register: (userData: RegisterData) => {
    return apiClient.post<LoginResponse>('/auth/register/', userData);
  },

  refreshToken: (refresh: string) => {
    return apiClient.post<{ access: string }>('/auth/token/refresh/', { refresh });
  },

  // Profile
  getProfile: () => {
    return apiClient.get<UserProfile>('/auth/profile/');
  },

  updateProfile: (userData: Partial<UserProfile>) => {
    return apiClient.patch<UserProfile>('/auth/profile/', userData);
  },

  changePassword: (passwordData: ChangePasswordData) => {
    return apiClient.post('/auth/change-password/', passwordData);
  },

  // Role Management
  switchRole: (roleId: string) => {
    return apiClient.post<UserProfile>(`/auth/switch-role/${roleId}/`);
  },

  getUserRoles: () => {
    return apiClient.get<Role[]>('/auth/user-roles/');
  },

  // User Management (Admin only)
  getUsers: (params?: {
    search?: string;
    role?: string;
    business?: string;
    is_active?: boolean;
    page?: number;
    page_size?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: User[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/auth/users/?${queryParams.toString()}`);
  },

  getUser: (id: string) => {
    return apiClient.get<User>(`/auth/users/${id}/`);
  },

  createUser: (userData: RegisterData & { role?: string; business?: string }) => {
    return apiClient.post<User>('/auth/users/', userData);
  },

  updateUser: (id: string, userData: Partial<User>) => {
    return apiClient.patch<User>(`/auth/users/${id}/`, userData);
  },

  deleteUser: (id: string) => {
    return apiClient.delete(`/auth/users/${id}/`);
  },

  assignRole: (id: string, roleId: string, businessId?: string) => {
    return apiClient.post(`/auth/users/${id}/assign-role/`, { role: roleId });
  },

  // Role Management (Admin only)
  getRoles: () => {
    return apiClient.get<Role[]>('/auth/roles/');
  },

  getRole: (id: string) => {
    return apiClient.get<Role>(`/auth/roles/${id}/`);
  },

  createRole: (roleData: Omit<Role, 'id'>) => {
    return apiClient.post<Role>('/auth/roles/', roleData);
  },

  updateRole: (id: string, roleData: Partial<Role>) => {
    return apiClient.patch<Role>(`/auth/roles/${id}/`, roleData);
  },

  deleteRole: (id: string) => {
    return apiClient.delete(`/auth/roles/${id}/`);
  },

  assignPermission: (id: string, permissionId: string) => {
    return apiClient.post(`/auth/roles/${id}/assign-permission/`, { permission: permissionId });
  },

  // Business Management
  getBusinesses: () => {
    return apiClient.get<Business[]>('/auth/businesses/');
  },

  getBusiness: (id: string) => {
    return apiClient.get<Business>(`/auth/businesses/${id}/`);
  },

  createBusiness: (businessData: Omit<Business, 'id' | 'created_at' | 'updated_at'>) => {
    return apiClient.post<Business>('/auth/businesses/', businessData);
  },

  updateBusiness: (id: string, businessData: Partial<Business>) => {
    return apiClient.patch<Business>(`/auth/businesses/${id}/`, businessData);
  },

  deleteBusiness: (id: string) => {
    return apiClient.delete(`/auth/businesses/${id}/`);
  },

  // Business Permissions
  getBusinessPermissions: (businessId: string) => {
    return apiClient.get<BusinessPermission[]>(`/auth/businesses/${businessId}/permissions/`);
  },

  grantBusinessPermission: (businessId: string, userId: string, permission: string) => {
    return apiClient.post<BusinessPermission>(`/auth/businesses/${businessId}/permissions/`, {
      user: userId,
      permission,
    });
  },

  revokeBusinessPermission: (businessId: string, permissionId: string) => {
    return apiClient.delete(`/auth/businesses/${businessId}/permissions/${permissionId}/`);
  },

  // Access Logs
  getAccessLogs: (params?: {
    user?: string;
    action?: string;
    resource_type?: string;
    success?: boolean;
    date_from?: string;
    date_to?: string;
    page?: number;
    page_size?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: AccessLog[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/auth/access-logs/?${queryParams.toString()}`);
  },

  getAccessLog: (id: string) => {
    return apiClient.get<AccessLog>(`/auth/access-logs/${id}/`);
  },

  // Phone Verification (SMS-based)
  sendPhoneVerification: (phone: string) => {
    return apiClient.post('/auth/send-phone-verification/', { phone });
  },

  verifyPhone: (phone: string, code: string) => {
    return apiClient.post('/auth/verify-phone/', { phone, code });
  },

  // Password Reset (SMS-based)
  requestPasswordReset: (phone: string) => {
    return apiClient.post('/auth/request-password-reset/', { phone });
  },

  resetPassword: (phone: string, code: string, newPassword: string) => {
    return apiClient.post('/auth/reset-password/', { phone, code, new_password: newPassword });
  },

  getMyBusinesses: () => {
    return apiClient.get('/auth/businesses/my_businesses/');
  },

  setActiveBusiness: (businessId: string) => {
    return apiClient.post(`/auth/businesses/${businessId}/set_active/`);
  },

  assignBusinessRole: (userId: string, businessId: string, role: string) => {
    return apiClient.post(`/auth/businesses/${businessId}/assign_role/`, {
      user_id: userId,
      role: role,
    });
  },

  getBusinessMemberships: (businessId?: string) => {
    const params = businessId ? { business_id: businessId } : {};
    return apiClient.get('/auth/business-memberships/', { params });
  },

  updateBusinessMembership: (membershipId: string, data: any) => {
    return apiClient.patch(`/auth/business-memberships/${membershipId}/`, data);
  },

  deleteBusinessMembership: (membershipId: string) => {
    return apiClient.delete(`/auth/business-memberships/${membershipId}/`);
  },
};