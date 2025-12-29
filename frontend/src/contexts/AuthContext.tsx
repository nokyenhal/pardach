import React, { createContext, useContext, useReducer, useEffect, useCallback, ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../services/api/auth';

// Types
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

export interface Role {
  id: string;
  name: string;
  display_name: string;
  description: string;
  permissions: Permission[];
  custom_permissions?: string[];
}

export interface Permission {
  id: string;
  name: string;
  display_name: string;
  description: string;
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
  members_count?: number;
  owner_name?: string;
}

export interface BusinessMembership {
  id: string;
  user: string;
  user_name: string;
  user_full_name: string;
  business: string;
  business_name: string;
  role: string;
  role_name: string;
  is_active: boolean;
  joined_at: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  permissions: string[];
  activeBusiness: Business | null;
  availableBusinesses: Business[];
  currentRole: Role | null;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  changePassword: (passwordData: ChangePasswordData) => Promise<void>;
  switchRole: (roleId: string) => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  refreshUser: () => Promise<void>;
  setActiveBusiness: (business: Business) => Promise<void>;
  switchBusiness: (businessId: string) => Promise<void>;
  getAvailableBusinesses: () => Promise<void>;
  assignRole: (userId: string, businessId: string, role: string) => Promise<void>;
  getBusinessMemberships: (businessId?: string) => Promise<BusinessMembership[]>;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role?: string;
}

export interface ChangePasswordData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// Action Types
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: User }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'AUTH_UPDATE'; payload: Partial<User> }
  | { type: 'AUTH_CLEAR_ERROR' };

// Initial State
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  permissions: [],
  activeBusiness: null,
  availableBusinesses: [],
  currentRole: null,
};

// Reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      // استفاده از custom_permissions اگر موجود باشد، در غیر این صورت از permissions
      const permissions = action.payload.current_role?.custom_permissions || 
                         action.payload.current_role?.permissions?.map(p => p.name) || 
                         action.payload.permissions?.custom || [];
      
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        permissions,
        activeBusiness: action.payload.business || null,
        currentRole: action.payload.current_role || null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
        permissions: [],
      };
    case 'AUTH_LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        permissions: [],
      };
    case 'AUTH_UPDATE':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    case 'AUTH_CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

// Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const queryClient = useQueryClient();

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      dispatch({ type: 'AUTH_START' });
      // Verify token and get user data
      authApi.getProfile()
        .then(response => {
          dispatch({ type: 'AUTH_SUCCESS', payload: response.data });
        })
        .catch(() => {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          dispatch({ type: 'AUTH_LOGOUT' });
        });
    }
  }, []);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      const data = (response as any)?.data || response;
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.user });
    },
    onError: (error: any) => {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message || 'خطا در ورود' });
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (response) => {
      const data = (response as any)?.data || response;
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.user });
    },
    onError: (error: any) => {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message || 'خطا در ثبت‌نام' });
    },
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (response) => {
      const user = (response as any)?.data || response;
      dispatch({ type: 'AUTH_UPDATE', payload: user });
    },
    onError: (error: any) => {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message || 'خطا در به‌روزرسانی پروفایل' });
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      // Password changed successfully
    },
    onError: (error: any) => {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message || 'خطا در تغییر رمز عبور' });
    },
  });

  // Switch role mutation
  const switchRoleMutation = useMutation({
    mutationFn: authApi.switchRole,
    onSuccess: (response) => {
      const user = (response as any)?.data || response;
      dispatch({ type: 'AUTH_SUCCESS', payload: user as any });
    },
    onError: (error: any) => {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message || 'خطا در تغییر نقش' });
    },
  });

  // Functions
  const login = async (credentials: LoginCredentials) => {
    dispatch({ type: 'AUTH_START' });
    await loginMutation.mutateAsync(credentials);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    queryClient.clear();
    dispatch({ type: 'AUTH_LOGOUT' });
  };

  const register = async (userData: RegisterData) => {
    dispatch({ type: 'AUTH_START' });
    await registerMutation.mutateAsync(userData);
  };

  const updateProfile = async (userData: Partial<User>) => {
    await updateProfileMutation.mutateAsync(userData);
  };

  const changePassword = async (passwordData: ChangePasswordData) => {
    await changePasswordMutation.mutateAsync(passwordData);
  };

  const switchRole = async (roleId: string) => {
    await switchRoleMutation.mutateAsync(roleId);
  };

  const refreshUser = async () => {
    try {
      const response = await authApi.getProfile();
      dispatch({ type: 'AUTH_SUCCESS', payload: response.data });
    } catch (error) {
      logout();
    }
  };

  // Permission checks
  const hasPermission = (permission: string): boolean => {
    // Superuser has all permissions
    if (state.user?.is_superuser) {
      return true;
    }
    
    // Check exact permission
    if (state.permissions.includes(permission)) {
      return true;
    }
    
    // Check wildcard permissions (catalog:*, designs:*, etc.)
    const [resource] = permission.split(':');
    const wildcardPermission = `${resource}:*`;
    if (state.permissions.includes(wildcardPermission)) {
      return true;
    }
    
    return false;
  };

  const hasRole = (role: string): boolean => {
    // Superuser automatically has admin role
    if (role === 'admin' && state.user?.is_superuser) {
      return true;
    }
    return state.user?.current_role?.name === role;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    // Superuser automatically has admin role
    if (roles.includes('admin') && state.user?.is_superuser) {
      return true;
    }
    return roles.includes(state.user?.current_role?.name || '');
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    // Superuser has all permissions
    if (state.user?.is_superuser) {
      return true;
    }
    return permissions.some(permission => state.permissions.includes(permission));
  };

  // Business management functions
  const setActiveBusiness = async (business: Business) => {
    try {
      await authApi.setActiveBusiness(business.id);
      dispatch({ type: 'AUTH_UPDATE', payload: { business } });
    } catch (error) {
      console.error('Error setting active business:', error);
    }
  };

  const switchBusiness = async (businessId: string) => {
    try {
      await authApi.setActiveBusiness(businessId);
      const businessesResponse = await authApi.getMyBusinesses();
      // Handle response structure: { data: { businesses: [...], count: ... } } or { data: { success: true, businesses: [...] } }
      const responseData = (businessesResponse as any)?.data || businessesResponse;
      const businesses = responseData.businesses || 
                        (Array.isArray(responseData) ? responseData : []) ||
                        (Array.isArray((businessesResponse as any)?.data) ? (businessesResponse as any).data : []);
      const activeBusiness = businesses.find((b: any) => b.id === businessId || b.id === parseInt(businessId));
      if (activeBusiness) {
        dispatch({ type: 'AUTH_UPDATE', payload: { business: activeBusiness } });
      }
    } catch (error) {
      console.error('Error switching business:', error);
    }
  };

  const getAvailableBusinesses = useCallback(async () => {
    try {
      const businessesResponse = await authApi.getMyBusinesses();
      // Handle response structure: { data: { businesses: [...], count: ... } } or { data: { success: true, businesses: [...] } }
      const responseData = (businessesResponse as any)?.data || businessesResponse;
      const businesses = responseData.businesses || 
                        (Array.isArray(responseData) ? responseData : []) ||
                        (Array.isArray((businessesResponse as any)?.data) ? (businessesResponse as any).data : []);
      dispatch({ type: 'AUTH_UPDATE', payload: { availableBusinesses: businesses } as any });
    } catch (error) {
      console.error('Error fetching businesses:', error);
    }
  }, []); // Empty dependency array - این تابع نباید وابستگی داشته باشد

  const assignRole = async (userId: string, businessId: string, role: string) => {
    try {
      await authApi.assignRole(userId, businessId, role);
    } catch (error) {
      console.error('Error assigning role:', error);
      throw error;
    }
  };

  const getBusinessMemberships = async (businessId?: string): Promise<BusinessMembership[]> => {
    try {
      const membershipsResponse = await authApi.getBusinessMemberships(businessId);
      const memberships = Array.isArray((membershipsResponse as any)?.data) ? (membershipsResponse as any).data : (Array.isArray(membershipsResponse) ? membershipsResponse : []);
      return memberships;
    } catch (error) {
      console.error('Error fetching business memberships:', error);
      return [];
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    register,
    updateProfile,
    changePassword,
    switchRole,
    hasPermission,
    hasRole,
    hasAnyRole,
    hasAnyPermission,
    refreshUser,
    setActiveBusiness,
    switchBusiness,
    getAvailableBusinesses,
    assignRole,
    getBusinessMemberships,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// HOC for protected routes
export const withAuth = <P extends object>(
  Component: React.ComponentType<P>,
  requiredRole?: string,
  requiredPermission?: string
) => {
  return (props: P) => {
    const { isAuthenticated, hasRole, hasPermission, isLoading } = useAuth();

    if (isLoading) {
      return <div>در حال بارگذاری...</div>;
    }

    if (!isAuthenticated) {
      return <div>لطفاً وارد شوید</div>;
    }

    if (requiredRole && !hasRole(requiredRole)) {
      return <div>شما دسترسی لازم را ندارید</div>;
    }

    if (requiredPermission && !hasPermission(requiredPermission)) {
      return <div>شما مجوز لازم را ندارید</div>;
    }

    return <Component {...props} />;
  };
};
